import React, { useState } from 'react';
import { Edit3, Save, X, Plus, Trash2 } from 'lucide-react';
import type { SchoolSettings, TimelineItem } from '../types';

interface HistoryPageProps {
  settings: SchoolSettings;
  isAdmin: boolean;
  onSaveSettings: (next: SchoolSettings) => Promise<void>;
  onToast: (msg: string) => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({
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
      onToast('Đã lưu lịch sử trường.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Không lưu được lịch sử.');
    } finally {
      setSaving(false);
    }
  };

  const updateItem = (idx: number, patch: Partial<TimelineItem>) => {
    setDraft((prev) => {
      const next = [...prev.historyTimeline];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, historyTimeline: next };
    });
  };

  const addItem = () => {
    setDraft((prev) => ({
      ...prev,
      historyTimeline: [
        ...prev.historyTimeline,
        { id: `t-${Date.now()}`, year: '2027', title: 'Cột mốc mới', description: '' },
      ],
    }));
  };

  const removeItem = (idx: number) => {
    setDraft((prev) => ({
      ...prev,
      historyTimeline: prev.historyTimeline.filter((_, i) => i !== idx),
    }));
  };

  const data = editing ? draft : settings;

  return (
    <div className="space-y-5 animate-page">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-[#c39a58] font-semibold mb-1.5">
            OUR STORY · 学校沿革
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#24332e]">
            Lịch sử hình thành
          </h1>
          <p className="text-xs text-[#69756d] leading-relaxed max-w-2xl mt-1.5">
            Lịch sử Minh Đức hoàn toàn hư cấu, dùng làm nền tảng cho thế giới nhập vai học đường hiện đại tại Trung Quốc.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#294b40]">
            Established {data.founded}
          </span>
          {isAdmin && !editing && (
            <button type="button" onClick={startEdit} className="md-btn md-btn-primary text-xs">
              <Edit3 className="w-3.5 h-3.5" />
              Sửa lịch sử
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
                {saving ? 'Đang lưu...' : 'Lưu'}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-4 items-start">
        <div className="md-card p-6 space-y-4">
          <div className="text-[10px] tracking-[2px] uppercase text-[#c39a58] font-semibold">
            FROM {data.founded} TO 2026
          </div>
          <h2 className="font-display text-3xl font-semibold leading-tight text-[#24332e]">
            Từ một khu học xá mới
            <br />
            đến một mái trường rộng mở.
          </h2>
          {!editing ? (
            <>
              <p className="text-[13px] text-[#5c6860] leading-loose">{data.historyIntro}</p>
              <p className="text-[13px] text-[#5c6860] leading-loose">{data.historyIntro2}</p>
              <div className="bg-[#f5f0e5] border border-[#e8dec7] rounded-xl p-3.5 text-xs text-[#6e5936] leading-relaxed">
                {data.historyNote}
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="md-label">Đoạn giới thiệu 1</label>
                <textarea
                  rows={4}
                  className="md-input resize-y"
                  value={draft.historyIntro}
                  onChange={(e) => setDraft((p) => ({ ...p, historyIntro: e.target.value }))}
                />
              </div>
              <div>
                <label className="md-label">Đoạn giới thiệu 2</label>
                <textarea
                  rows={4}
                  className="md-input resize-y"
                  value={draft.historyIntro2}
                  onChange={(e) => setDraft((p) => ({ ...p, historyIntro2: e.target.value }))}
                />
              </div>
              <div>
                <label className="md-label">Ghi chú cuối khung</label>
                <input
                  className="md-input"
                  value={draft.historyNote}
                  onChange={(e) => setDraft((p) => ({ ...p, historyNote: e.target.value }))}
                />
              </div>
            </div>
          )}
        </div>

        <div className="md-card p-6">
          <div className="flex items-baseline justify-between mb-4">
            <h3 className="font-display text-xl font-semibold text-[#24332e]">
              Dòng thời gian
            </h3>
            <span className="text-[11px] text-[#7c867f] font-cn">学校大事记</span>
          </div>

          <div className="space-y-4">
            {data.historyTimeline.map((item, idx) => (
              <div
                key={item.id || idx}
                className="pb-4 border-b border-[#ece8de] last:border-b-0 last:pb-0"
              >
                {!editing ? (
                  <>
                    <div className="text-xs font-bold text-[#9a7843] tabular-nums">
                      {item.year}
                    </div>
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
                        className="md-input text-xs w-24 tabular-nums"
                        value={item.year}
                        onChange={(e) => updateItem(idx, { year: e.target.value })}
                        placeholder="Năm"
                      />
                      <input
                        className="md-input text-xs flex-1"
                        value={item.title}
                        onChange={(e) => updateItem(idx, { title: e.target.value })}
                        placeholder="Tiêu đề cột mốc"
                      />
                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        className="text-[#a94b44] p-1"
                        aria-label="Xóa"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      className="md-input text-xs resize-y"
                      value={item.description}
                      onChange={(e) => updateItem(idx, { description: e.target.value })}
                      placeholder="Mô tả"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          {editing && (
            <button type="button" onClick={addItem} className="md-btn mt-4 w-full">
              <Plus className="w-3.5 h-3.5" />
              Thêm cột mốc lịch sử
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
