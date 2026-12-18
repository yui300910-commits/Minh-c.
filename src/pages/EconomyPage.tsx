import React, { useEffect, useMemo, useState } from 'react';
import { RefreshCw, Wallet, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import type {
  AuthUserState,
  CharacterProfile,
  CurrencyTransaction,
  TxType,
} from '../types';

interface EconomyPageProps {
  profiles: CharacterProfile[];
  transactions: CurrencyTransaction[];
  user: AuthUserState | null;
  onUpdateCurrency: (params: {
    profile: CharacterProfile;
    txType: Exclude<TxType, 'mission_reward'>;
    amount: number;
    reason: string;
  }) => Promise<void>;
  onRequestLogin: () => void;
  onToast: (msg: string) => void;
}

const CURRENCIES = ['VND', 'USD', 'EUR', 'JPY', 'KRW', 'SGD'] as const;

export const EconomyPage: React.FC<EconomyPageProps> = ({
  profiles,
  transactions,
  user,
  onUpdateCurrency,
  onRequestLogin,
  onToast,
}) => {
  const [rates, setRates] = useState<Record<string, number>>({});
  const [rateUpdated, setRateUpdated] = useState('Chưa tải tỷ giá.');
  const [loadingRates, setLoadingRates] = useState(false);

  const [convertAmount, setConvertAmount] = useState(100);
  const [convertTo, setConvertTo] = useState<(typeof CURRENCIES)[number]>('VND');

  // Self-update wallet form
  const editableProfiles = useMemo(() => {
    if (!user) return [];
    if (user.isAdmin) return profiles;
    return profiles.filter((p) => p.ownerUid === user.uid);
  }, [profiles, user]);

  const [selectedProfileId, setSelectedProfileId] = useState('');
  const [txType, setTxType] = useState<Exclude<TxType, 'mission_reward'>>('add');
  const [amount, setAmount] = useState('100');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editableProfiles.length && !editableProfiles.some((p) => p.id === selectedProfileId)) {
      setSelectedProfileId(editableProfiles[0].id);
    }
  }, [editableProfiles, selectedProfileId]);

  const fetchRates = async () => {
    setLoadingRates(true);
    setRateUpdated('Đang tải tỷ giá CNY...');
    try {
      const res = await fetch('https://open.er-api.com/v6/latest/CNY', {
        cache: 'no-store',
      });
      if (!res.ok) throw new Error('Không kết nối được nguồn tỷ giá');
      const data = await res.json();
      if (data.result !== 'success') throw new Error('Nguồn tỷ giá chưa phản hồi');
      setRates(data.rates || {});
      setRateUpdated(
        `Cập nhật: ${new Date(data.time_last_update_unix * 1000).toLocaleString('vi-VN')} · Nguồn: open.er-api.com`
      );
    } catch {
      setRateUpdated('Không tải được tỷ giá mới. Vui lòng thử lại sau.');
    } finally {
      setLoadingRates(false);
    }
  };

  useEffect(() => {
    void fetchRates();
  }, []);

  const selectedProfile = editableProfiles.find((p) => p.id === selectedProfileId);
  const currentRate = rates[convertTo];

  const handleWalletUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onRequestLogin();
      return;
    }
    if (!selectedProfile) {
      onToast('Bạn chưa có hồ sơ nhân vật nào để cập nhật tiền tệ.');
      return;
    }
    const num = Number(amount);
    if (!Number.isFinite(num) || num < 0) {
      onToast('Số tiền phải là số không âm hợp lệ.');
      return;
    }
    if (!reason.trim()) {
      onToast('Vui lòng nhập lý do cập nhật tiền tệ (ví dụ: mua sắm, nhận lương, đóng quỹ...).');
      return;
    }

    setSubmitting(true);
    try {
      await onUpdateCurrency({
        profile: selectedProfile,
        txType,
        amount: num,
        reason: reason.trim(),
      });
      setReason('');
      onToast(`Đã cập nhật số dư NDT cho ${selectedProfile.name}.`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Cập nhật tiền tệ thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 animate-page">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-[#c39a58] font-semibold mb-1.5">
            CURRENCY &amp; ECONOMY · 人民币
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#24332e]">
            NDT &amp; tỷ giá
          </h1>
          <p className="text-xs text-[#69756d] leading-relaxed max-w-3xl mt-1.5">
            Đơn vị tiền tệ dùng trong thế giới Minh Đức là Nhân dân tệ Trung Quốc (CNY / NDT / ¥). Người chơi có thể <b>tự cập nhật số dư NDT</b> cho từng nhân vật thuộc tài khoản của mình kèm lý do giao dịch rõ ràng.
          </p>
        </div>
        <span className="text-xs font-semibold text-[#99763c]">¥ Renminbi</span>
      </div>

      {/* Self-service Currency Update Panel */}
      <section className="md-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <Wallet className="w-5 h-5 text-[#294b40]" />
            <div>
              <h3 className="font-display text-xl font-semibold text-[#24332e]">
                Cập nhật tiền tệ (Ví NDT nhân vật)
              </h3>
              <p className="text-[11px] text-[#69756d]">
                {user?.isAdmin
                  ? 'Quyền quản trị: Bạn có thể cập nhật số dư NDT cho bất kỳ nhân vật nào.'
                  : 'Mỗi người chơi được tự cập nhật cộng / trừ / đặt lại số dư NDT cho các nhân vật của mình.'}
              </p>
            </div>
          </div>
          {selectedProfile && (
            <div className="text-right">
              <div className="text-[11px] text-[#7c867f]">Số dư hiện tại</div>
              <div className="font-display text-2xl font-semibold text-[#294b40] tabular-nums">
                ¥{Number(selectedProfile.balance || 0).toLocaleString('vi-VN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
            </div>
          )}
        </div>

        {!user ? (
          <div className="bg-[#f5f0e5] border border-[#e8dec7] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#6e5936]">
              Vui lòng đăng nhập Google để tự cập nhật tiền tệ NDT cho các nhân vật của bạn.
            </span>
            <button type="button" onClick={onRequestLogin} className="md-btn md-btn-primary">
              Đăng nhập Google
            </button>
          </div>
        ) : editableProfiles.length === 0 ? (
          <div className="bg-[#f5f0e5] border border-[#e8dec7] rounded-xl p-4 text-xs text-[#6e5936]">
            Tài khoản của bạn chưa có nhân vật nào. Hãy tạo hồ sơ tại mục <b>Lưu trữ hồ sơ</b> để sử dụng ví NDT.
          </div>
        ) : (
          <form onSubmit={handleWalletUpdate} className="grid grid-cols-1 md:grid-cols-4 gap-3.5 items-end">
            <div>
              <label className="md-label">Chọn nhân vật</label>
              <select
                className="md-input"
                value={selectedProfileId}
                onChange={(e) => setSelectedProfileId(e.target.value)}
              >
                {editableProfiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (¥{Number(p.balance || 0).toLocaleString('vi-VN')})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="md-label">Loại cập nhật</label>
              <select
                className="md-input"
                value={txType}
                onChange={(e) =>
                  setTxType(e.target.value as Exclude<TxType, 'mission_reward'>)
                }
              >
                <option value="add">Cộng tiền (+ NDT)</option>
                <option value="subtract">Trừ tiền (− NDT)</option>
                <option value="set">Đặt lại số dư (= NDT)</option>
              </select>
            </div>
            <div>
              <label className="md-label">Số tiền (NDT)</label>
              <input
                type="number"
                min={0}
                step="0.01"
                className="md-input tabular-nums"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div>
              <label className="md-label">Lý do giao dịch *</label>
              <input
                className="md-input"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="VD: Mua sách, nhận lương, thưởng..."
              />
            </div>
            <div className="md:col-span-4 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="md-btn md-btn-primary"
              >
                {submitting ? 'Đang cập nhật...' : 'Xác nhận cập nhật NDT'}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Transaction Ledger */}
      <section className="md-card p-5 sm:p-6">
        <div className="flex items-baseline justify-between gap-2 mb-3">
          <h3 className="font-display text-xl font-semibold text-[#24332e]">
            Sổ giao dịch NDT gần đây
          </h3>
          <span className="text-xs text-[#7c867f] tabular-nums">
            {transactions.length} giao dịch
          </span>
        </div>
        {transactions.length === 0 ? (
          <div className="py-6 text-center text-xs text-[#69756d]">
            Chưa có giao dịch cập nhật tiền tệ nào được ghi nhận.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[650px]">
              <thead>
                <tr className="bg-[#f7f6f1] text-left text-[10px] tracking-wider uppercase text-[#7c867f]">
                  <th className="py-2.5 px-3">Nhân vật</th>
                  <th className="py-2.5 px-3">Loại</th>
                  <th className="py-2.5 px-3">Biến động</th>
                  <th className="py-2.5 px-3">Số dư mới</th>
                  <th className="py-2.5 px-3">Lý do</th>
                  <th className="py-2.5 px-3">Thời gian</th>
                </tr>
              </thead>
              <tbody>
                {transactions.slice(0, 40).map((tx) => {
                  const positive = tx.delta >= 0;
                  return (
                    <tr key={tx.id} className="border-t border-[#e8e5dc] text-xs">
                      <td className="py-2.5 px-3 font-semibold text-[#24332e]">
                        {tx.profileName}
                      </td>
                      <td className="py-2.5 px-3 text-[#69756d]">
                        {tx.txType === 'add'
                          ? 'Cộng tiền'
                          : tx.txType === 'subtract'
                            ? 'Trừ tiền'
                            : tx.txType === 'mission_reward'
                              ? 'Thưởng nhiệm vụ'
                              : 'Đặt lại'}
                      </td>
                      <td
                        className={`py-2.5 px-3 font-semibold tabular-nums ${
                          positive ? 'text-[#294b40]' : 'text-[#a94b44]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-0.5">
                          {positive ? (
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          ) : (
                            <ArrowDownRight className="w-3.5 h-3.5" />
                          )}
                          {positive ? '+' : ''}
                          {Number(tx.delta || 0).toLocaleString('vi-VN')} ¥
                        </span>
                      </td>
                      <td className="py-2.5 px-3 tabular-nums font-medium">
                        ¥{Number(tx.newBalance || 0).toLocaleString('vi-VN')}
                      </td>
                      <td className="py-2.5 px-3 text-[#546159]">{tx.reason}</td>
                      <td className="py-2.5 px-3 text-[#7c867f] text-[11px] tabular-nums">
                        {new Date(tx.createdAt).toLocaleString('vi-VN')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Exchange Rates + Converter (preserved from original HTML) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="md-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="font-display text-xl font-semibold text-[#24332e]">
              Tỷ giá tham khảo trực tuyến
            </h3>
            <button
              type="button"
              onClick={fetchRates}
              disabled={loadingRates}
              className="md-btn py-1.5 px-3 text-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingRates ? 'animate-spin' : ''}`} />
              Cập nhật
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {CURRENCIES.map((code) => {
              const r = rates[code];
              const formatted = r
                ? code === 'VND'
                  ? Number(r).toLocaleString('vi-VN', { maximumFractionDigits: 1 })
                  : Number(r).toFixed(code === 'JPY' || code === 'KRW' ? 2 : 4)
                : '—';
              return (
                <div key={code} className="bg-[#f7f6f1] rounded-xl p-3">
                  <span className="block text-[11px] text-[#7c867f]">1 NDT → {code}</span>
                  <b className="block font-display text-xl text-[#24332e] mt-1 tabular-nums">
                    {formatted}
                  </b>
                </div>
              );
            })}
          </div>
          <div className="text-[11px] text-[#7c867f] mt-3">{rateUpdated}</div>
        </div>

        <div className="md-card p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-2 mb-4">
            <h3 className="font-display text-xl font-semibold text-[#24332e]">
              Công cụ quy đổi
            </h3>
            <span className="text-[10px] tracking-wider uppercase text-[#7c867f]">
              Converter
            </span>
          </div>
          <div className="space-y-3">
            <div>
              <label className="md-label">Số tiền (NDT)</label>
              <input
                type="number"
                min={0}
                className="md-input tabular-nums"
                value={convertAmount}
                onChange={(e) => setConvertAmount(Number(e.target.value || 0))}
              />
            </div>
            <div>
              <label className="md-label">Đổi sang</label>
              <select
                className="md-input"
                value={convertTo}
                onChange={(e) =>
                  setConvertTo(e.target.value as (typeof CURRENCIES)[number])
                }
              >
                <option value="VND">Việt Nam đồng (VND)</option>
                <option value="USD">Đô la Mỹ (USD)</option>
                <option value="EUR">Euro (EUR)</option>
                <option value="JPY">Yên Nhật (JPY)</option>
                <option value="KRW">Won Hàn Quốc (KRW)</option>
                <option value="SGD">Đô la Singapore (SGD)</option>
              </select>
            </div>
          </div>
          <div className="mt-4 bg-[#f5f0e5] border border-[#e8dec7] rounded-xl p-4 text-[#6e5936]">
            <div className="text-[11px]">Giá trị quy đổi ước tính</div>
            <div className="font-display text-2xl font-semibold text-[#24332e] mt-1 tabular-nums">
              {currentRate
                ? `${convertAmount.toLocaleString('vi-VN')} NDT ≈ ${(
                    convertAmount * currentRate
                  ).toLocaleString('vi-VN', { maximumFractionDigits: 2 })} ${convertTo}`
                : 'Chưa có dữ liệu'}
            </div>
            <div className="text-[11px] mt-1">
              {currentRate
                ? `Tham khảo: 1 NDT = ${Number(currentRate).toLocaleString('vi-VN', {
                    maximumFractionDigits: 5,
                  })} ${convertTo}.`
                : 'Nhấn “Cập nhật” để lấy tỷ giá trực tuyến.'}
            </div>
          </div>
        </div>
      </div>

      {/* Accounting principles */}
      <div className="md-card p-5 sm:p-6">
        <div className="flex items-baseline justify-between mb-4">
          <h3 className="font-display text-xl font-semibold text-[#24332e]">
            Nguyên tắc kinh tế trong role
          </h3>
          <span className="text-[10px] tracking-wider uppercase text-[#7c867f]">
            NDT Accounting
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-[#69756d] leading-relaxed">
          <div>
            <b className="text-[#24332e] block mb-1">01 · Đơn vị</b>
            Toàn bộ khoản tiền trong hồ sơ nhân vật sử dụng NDT (¥), không dùng Hoa lượng.
          </div>
          <div>
            <b className="text-[#24332e] block mb-1">02 · Sổ giao dịch</b>
            Mỗi khoản cộng/trừ hoặc thưởng nhiệm vụ đều lưu lý do và thời điểm cụ thể trong sổ giao dịch.
          </div>
          <div>
            <b className="text-[#24332e] block mb-1">03 · Tỷ giá</b>
            Tỷ giá là dữ liệu tham khảo từ API trực tuyến, không phải tỷ giá thanh toán thực tế.
          </div>
        </div>
      </div>
    </div>
  );
};
