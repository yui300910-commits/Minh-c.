import React, { useState } from 'react';
import { Edit3, Save, X, Plus, Trash2 } from 'lucide-react';
import type { RuleEntry, SchoolSettings } from '../types';

interface RulesPageProps {
  settings: SchoolSettings;
  isAdmin: boolean;
  onSaveSettings: (next: SchoolSettings) => Promise<void>;
  onToast: (msg: string) => void;
}

export const RulesPage: React.FC<RulesPageProps> = ({
  settings,
  isAdmin,
  onSaveSettings,
  onToast,
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<SchoolSettings>(settings);
  const [saving, setSaving] = useState(false);

  const startEdit = () => {
    setDraft(JSON.parse(JSON.stringify(settings)));
    setEditing(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveSettings(draft);
      setEditing(false);
      onToast('Đã lưu nội quy & quy cách role.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Không lưu được nội quy.');
    } finally {
      setSaving(false);
    }
  };

  const updateList = (
    key: 'rulesRoles' | 'rulesGuidelines',
    idx: number,
    patch: Partial<RuleEntry>
  ) => {
    setDraft((prev) => {
      const arr = [...prev[key]];
      arr[idx] = { ...arr[idx], ...patch };
      return { ...prev, [key]: arr };
    });
  };

  const addEntry = (key: 'rulesRoles' | 'rulesGuidelines') => {
    setDraft((prev) => ({
      ...prev,
      [key]: [
        ...prev[key],
        {
          id: `${key}-${Date.now()}`,
          label: `0${prev[key].length + 1} · Mục mới`,
          title: 'Tiêu đề nội quy',
          description: 'Mô tả chi tiết...',
        },
      ],
    }));
  };

  const removeEntry = (key: 'rulesRoles' | 'rulesGuidelines', idx: number) => {
    setDraft((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== idx),
    }));
  };

  const data = editing ? draft : settings;

  const renderSection = (
    key: 'rulesRoles' | 'rulesGuidelines',
    heading: string
  ) => (
    <div className="md-card p-6">
      <h3 className="font-display text-xl font-semibold text-[#24332e] mb-4">
        {heading}
      </h3>
      <div className="space-y-4">
        {data[key].map((item, idx) => (
          <div
            key={item.id || idx}
            className="pb-4 border-b border-[#ece8de] last:border-b-0 last:pb-0"
          >
            {!editing ? (
              <>
                <div className="text-[11px] font-bold text-[#9a7843]">{item.label}</div>
                <h4 className="text-sm font-semibold text-[#24332e] mt-0.5">
                  {item.title}
                </h4>
                <p className="text-xs text-[#69756d] leading-relaxed mt-1">
                  {item.description}
                </p>
              </>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    className="md-input text-xs flex-1"
                    value={item.label}
                    onChange={(e) => updateList(key, idx, { label: e.target.value })}
                    placeholder="Nhãn"
                  />
                  <button
                    type="button"
                    onClick={() => removeEntry(key, idx)}
                    className="text-[#a94b44] p-1"
                    aria-label="Xóa"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <input
                  className="md-input text-xs"
                  value={item.title}
                  onChange={(e) => updateList(key, idx, { title: e.target.value })}
                  placeholder="Tiêu đề"
                />
                <textarea
                  rows={2}
                  className="md-input text-xs resize-y"
                  value={item.description}
                  onChange={(e) =>
                    updateList(key, idx, { description: e.target.value })
                  }
                  placeholder="Nội dung"
                />
              </div>
            )}
          </div>
        ))}
      </div>
      {editing && (
        <button type="button" onClick={() => addEntry(key)} className="md-btn mt-4 w-full">
          <Plus className="w-3.5 h-3.5" />
          Thêm mục nội quy
        </button>
      )}
    </div>
  );

  return (
    <div className="space-y-5 animate-page">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-[#c39a58] font-semibold mb-1.5">
            CAMPUS HANDBOOK · 校规
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#24332e]">
            Nội quy &amp; quy cách role
          </h1>
          <p className="text-xs text-[#69756d] leading-relaxed max-w-2xl mt-1.5">
            Quy tắc vận hành thế giới nhập vai. Không tự động loại bỏ các tình tiết xung đột hư cấu trong câu chuyện.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#9b4a42]">Roleplay Sandbox</span>
          {isAdmin && !editing && (
            <button type="button" onClick={startEdit} className="md-btn md-btn-primary text-xs">
              <Edit3 className="w-3.5 h-3.5" />
              Chỉnh sửa nội quy
            </button>
          )}
          {editing && (
            <>
              <button type="button" onClick={() => setEditing(false)} className="md-btn text-xs">
                <X className="w-3.5 h-3.5" />
                Hủy
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="md-btn md-btn-primary text-xs"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Đang lưu...' : 'Lưu nội quy'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Roleplay Notice */}
      <div className="bg-[#f5f0e5] border border-[#e8dec7] rounded-xl p-4 text-xs text-[#6e5936] leading-relaxed">
        {!editing ? (
          <>
            <b className="text-[#5e4822]">Nguyên tắc bối cảnh: </b>
            {data.rulesNotice}
          </>
        ) : (
          <div>
            <label className="md-label text-[#5e4822]">Nguyên tắc bối cảnh (banner đầu trang)</label>
            <textarea
              rows={3}
              className="md-input resize-y"
              value={draft.rulesNotice}
              onChange={(e) => setDraft((p) => ({ ...p, rulesNotice: e.target.value }))}
            />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        {renderSection('rulesRoles', 'Vai trò và quyền hạn')}
        {renderSection('rulesGuidelines', 'Quy cách nhập vai')}
      </div>
    </div>
  );
};
