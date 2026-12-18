import React, { useState } from 'react';
import { Edit3, Save, X, Plus, Trash2 } from 'lucide-react';
import type { CampusItem, SchoolSettings } from '../types';
import { SmartImage } from '../components/SmartImage';
import { ImageField } from '../components/ImageField';

interface CampusPageProps {
  settings: SchoolSettings;
  isAdmin: boolean;
  onSaveSettings: (next: SchoolSettings) => Promise<void>;
  onToast: (msg: string) => void;
}

export const CampusPage: React.FC<CampusPageProps> = ({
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
      onToast('Đã lưu hình ảnh và thông tin khuôn viên.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Không lưu được thay đổi.');
    } finally {
      setSaving(false);
    }
  };

  const updateItem = (idx: number, patch: Partial<CampusItem>) => {
    setDraft((prev) => {
      const items = [...prev.campusItems];
      items[idx] = { ...items[idx], ...patch };
      return { ...prev, campusItems: items };
    });
  };

  const addItem = () => {
    setDraft((prev) => ({
      ...prev,
      campusItems: [
        ...prev.campusItems,
        {
          id: `camp-${Date.now()}`,
          name: 'Khu vực mới',
          description: 'Mô tả khu vực khuôn viên...',
          image: '',
        },
      ],
    }));
  };

  const removeItem = (idx: number) => {
    setDraft((prev) => ({
      ...prev,
      campusItems: prev.campusItems.filter((_, i) => i !== idx),
    }));
  };

  const data = editing ? draft : settings;

  return (
    <div className="space-y-5 animate-page">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-[#c39a58] font-semibold mb-1.5">
            CAMPUS GUIDE · 校园地图
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#24332e]">
            Khuôn viên Minh Đức
          </h1>
          <p className="text-xs text-[#69756d] leading-relaxed max-w-2xl mt-1.5">
            Địa chỉ hư cấu tại quận Mẫn Hàng, Thượng Hải; kiến trúc và hình ảnh tham khảo các trường học hiện đại tại Trung Quốc.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isAdmin && !editing && (
            <button type="button" onClick={startEdit} className="md-btn md-btn-primary">
              <Edit3 className="w-3.5 h-3.5" />
              Sửa ảnh &amp; nội dung khuôn viên
            </button>
          )}
          {editing && (
            <>
              <button type="button" onClick={() => setEditing(false)} className="md-btn">
                <X className="w-3.5 h-3.5" />
                Hủy
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="md-btn md-btn-primary"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Đang lưu...' : 'Lưu khuôn viên'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Campus Hero Card */}
      <div className="md-card overflow-hidden">
        <SmartImage
          src={data.campusBanner}
          alt={data.name}
          fallbackLabel={data.name}
          className="w-full h-64 object-cover"
        />
        <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-display text-xl font-semibold text-[#24332e]">
              {data.name} · <span className="font-cn">{data.chinese}</span>
            </div>
            <div className="text-xs text-[#69756d] mt-1">{data.campusAddress}</div>
          </div>
          <span className="text-xs font-semibold text-[#99763c]">{data.campusArea}</span>
        </div>

        {editing && (
          <div className="p-5 border-t border-[#e5e1d7] bg-[#f8f7f2] grid grid-cols-1 md:grid-cols-2 gap-4">
            <ImageField
              label="Ảnh bìa khuôn viên"
              value={draft.campusBanner}
              onChange={(v) => setDraft((p) => ({ ...p, campusBanner: v }))}
              maxDimension={960}
            />
            <div className="space-y-3">
              <div>
                <label className="md-label">Địa chỉ hiển thị</label>
                <input
                  className="md-input"
                  value={draft.campusAddress}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, campusAddress: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="md-label">Quy mô / Diện tích</label>
                <input
                  className="md-input"
                  value={draft.campusArea}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, campusArea: e.target.value }))
                  }
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Campus Facilities */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.campusItems.map((item, idx) => (
          <div key={item.id || idx} className="md-card overflow-hidden flex flex-col">
            <SmartImage
              src={item.image}
              alt={item.name}
              fallbackLabel={item.name}
              className="w-full h-44 object-cover"
            />
            {!editing ? (
              <div className="p-4 sm:p-5">
                <h3 className="font-display text-lg font-semibold text-[#24332e]">
                  {item.name}
                </h3>
                <p className="text-xs text-[#69756d] leading-relaxed mt-1.5">
                  {item.description}
                </p>
              </div>
            ) : (
              <div className="p-4 space-y-3 bg-[#f8f7f2] flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase tracking-wider text-[#99763c] font-semibold">
                    Khu vực #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="text-[#a94b44] hover:underline text-[11px] inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    Xóa
                  </button>
                </div>
                <input
                  className="md-input text-xs"
                  value={item.name}
                  onChange={(e) => updateItem(idx, { name: e.target.value })}
                  placeholder="Tên khu vực"
                />
                <textarea
                  rows={2}
                  className="md-input text-xs resize-y"
                  value={item.description}
                  onChange={(e) => updateItem(idx, { description: e.target.value })}
                  placeholder="Mô tả"
                />
                <ImageField
                  label="Ảnh khu vực"
                  value={item.image}
                  onChange={(v) => updateItem(idx, { image: v })}
                  maxDimension={640}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {editing && (
        <button type="button" onClick={addItem} className="md-btn">
          <Plus className="w-4 h-4" />
          Thêm khu vực khuôn viên mới
        </button>
      )}
    </div>
  );
};
