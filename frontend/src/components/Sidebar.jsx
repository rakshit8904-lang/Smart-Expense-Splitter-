import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useApp } from '../context/AppContext';
import { createGroup, deleteGroup, updateMembers } from '../utils/api';

export default function Sidebar({ onClose }) {
  const { groups, setGroups, selectedGroup, selectGroup, fetchGroups } = useApp();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [membersInput, setMembersInput] = useState('');
  const [addMember, setAddMember] = useState('');
  const [creating, setCreating] = useState(false);

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!groupName.trim() || !membersInput.trim()) return;
    const members = membersInput.split(',').map((m) => m.trim()).filter(Boolean);
    if (members.length < 1) return toast.error('Add at least 1 member');
    setCreating(true);
    try {
      const res = await createGroup({ name: groupName, members });
      setGroups((prev) => [res.data.data, ...prev]);
      setGroupName(''); setMembersInput('');
      setShowCreateForm(false);
      toast.success(`Group "${res.data.data.name}" created!`);
      selectGroup(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create group');
    } finally { setCreating(false); }
  };

  const handleDeleteGroup = async (e, group) => {
    e.stopPropagation();
    if (!window.confirm(`Delete "${group.name}" and all its expenses?`)) return;
    try {
      await deleteGroup(group._id);
      setGroups((prev) => prev.filter((g) => g._id !== group._id));
      if (selectedGroup?._id === group._id) selectGroup(null);
      toast.success('Group deleted');
    } catch { toast.error('Failed to delete group'); }
  };

  const handleAddMember = async (e, group) => {
    e.preventDefault();
    const name = addMember.trim();
    if (!name) return;
    try {
      const res = await updateMembers(group._id, 'add', name);
      setGroups((prev) => prev.map((g) => g._id === group._id ? res.data.data : g));
      if (selectedGroup?._id === group._id) selectGroup(res.data.data);
      setAddMember('');
      toast.success(`${name} added`);
    } catch { toast.error('Failed to add member'); }
  };

  const handleRemoveMember = async (group, member) => {
    try {
      const res = await updateMembers(group._id, 'remove', member);
      setGroups((prev) => prev.map((g) => g._id === group._id ? res.data.data : g));
      if (selectedGroup?._id === group._id) selectGroup(res.data.data);
      toast.success(`${member} removed`);
    } catch { toast.error('Failed to remove member'); }
  };

  return (
    <div className="h-full bg-ink flex flex-col">
      {/* Header */}
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-white text-xl tracking-tight">SplitSmart</h1>
          <p className="text-white/40 text-xs font-body mt-0.5">Expense Splitter</p>
        </div>
        <button
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      {/* Groups list */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
        <div className="px-2 mb-3 flex items-center justify-between">
          <span className="text-white/40 text-xs font-display font-semibold uppercase tracking-widest">Groups</span>
          <button
            onClick={() => setShowCreateForm((v) => !v)}
            className="text-white/60 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </button>
        </div>

        {/* Create group form */}
        {showCreateForm && (
          <form onSubmit={handleCreateGroup} className="bg-white/5 rounded-xl p-3 mb-3 space-y-2 border border-white/10">
            <input
              className="w-full bg-white/10 text-white placeholder-white/30 text-sm rounded-lg px-3 py-2 border border-white/10 focus:outline-none focus:border-sage/50"
              placeholder="Group name"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
            />
            <input
              className="w-full bg-white/10 text-white placeholder-white/30 text-sm rounded-lg px-3 py-2 border border-white/10 focus:outline-none focus:border-sage/50"
              placeholder="Members (comma separated)"
              value={membersInput}
              onChange={(e) => setMembersInput(e.target.value)}
            />
            <div className="flex gap-2">
              <button type="submit" disabled={creating}
                className="flex-1 bg-sage text-white text-sm font-display font-semibold py-2 rounded-lg hover:bg-sage-dark transition-colors disabled:opacity-50">
                {creating ? 'Creating…' : 'Create'}
              </button>
              <button type="button" onClick={() => setShowCreateForm(false)}
                className="px-3 text-white/50 hover:text-white text-sm transition-colors">
                Cancel
              </button>
            </div>
          </form>
        )}

        {groups.length === 0 && (
          <div className="text-center py-8">
            <p className="text-white/30 text-sm font-body">No groups yet</p>
            <p className="text-white/20 text-xs mt-1">Click + to create one</p>
          </div>
        )}

        {groups.map((group) => (
          <div key={group._id}>
            <button
              onClick={() => { selectGroup(group); onClose(); }}
              className={`w-full text-left px-3 py-2.5 rounded-xl transition-all duration-150 group relative
                ${selectedGroup?._id === group._id
                  ? 'bg-sage/20 border border-sage/30'
                  : 'hover:bg-white/5 border border-transparent'
                }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className={`font-display font-semibold text-sm truncate ${selectedGroup?._id === group._id ? 'text-sage-light' : 'text-white'}`}>
                    {group.name}
                  </p>
                  <p className="text-white/40 text-xs mt-0.5 truncate">
                    {group.members.join(', ')}
                  </p>
                </div>
                <button
                  onClick={(e) => handleDeleteGroup(e, group)}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-white/40 hover:text-coral hover:bg-coral/10 transition-all flex-shrink-0"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
                </button>
              </div>
            </button>

            {/* Expanded member management when selected */}
            {selectedGroup?._id === group._id && (
              <div className="mx-2 mb-2 bg-white/5 rounded-xl p-2.5 border border-white/5">
                <p className="text-white/30 text-xs font-display font-semibold uppercase tracking-wider mb-2">Members</p>
                <div className="space-y-1 mb-2">
                  {group.members.map((m) => (
                    <div key={m} className="flex items-center justify-between gap-2">
                      <span className="text-white/70 text-xs font-body">{m}</span>
                      <button
                        onClick={() => handleRemoveMember(group, m)}
                        className="text-white/20 hover:text-coral text-xs transition-colors"
                      >×</button>
                    </div>
                  ))}
                </div>
                <form onSubmit={(e) => handleAddMember(e, group)} className="flex gap-1">
                  <input
                    className="flex-1 bg-white/10 text-white placeholder-white/20 text-xs rounded-lg px-2 py-1.5 border border-white/10 focus:outline-none focus:border-sage/40"
                    placeholder="Add member"
                    value={addMember}
                    onChange={(e) => setAddMember(e.target.value)}
                  />
                  <button type="submit" className="bg-sage/20 text-sage-light text-xs px-2 rounded-lg hover:bg-sage/30 transition-colors">+</button>
                </form>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-white/10">
        <p className="text-white/20 text-xs font-mono text-center">
          {groups.length} group{groups.length !== 1 ? 's' : ''}
        </p>
      </div>
    </div>
  );
}
