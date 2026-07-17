import {
  X, MapPin, Phone, Mail, ShoppingBag, Activity, Home, Truck,
  CreditCard, Ban, PauseCircle, CheckCircle2, ChevronDown, ChevronUp,
  Package, Heart, ShieldAlert
} from 'lucide-react';
import { useEffect, useState, Fragment } from 'react';
import { getAdminBuyerDetails, updateAdminBuyerStatus } from '@/lib/api/admin-api';

export type Customer = any;

const formatCurrency = (value: any, currency = 'INR') =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(Number(value || 0));

const formatDateTime = (value: any) => value
  ? new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
  : 'N/A';

const formatDate = (value: any) => value
  ? new Date(value).toLocaleDateString('en-IN', { month: 'short', day: '2-digit', year: 'numeric' })
  : 'N/A';

const toTitleStatus = (status?: string) => {
  if (!status) return 'Unknown';
  if (status === 'blocked') return 'Banned';
  if (status === 'suspended') return 'On Hold';
  return status.charAt(0).toUpperCase() + status.slice(1);
};

const statusClass = (status?: string) => {
  if (status === 'active' || status === 'Active') return 'bg-[#00ffc8]/10 text-[#00ffc8]';
  if (status === 'suspended' || status === 'On Hold') return 'bg-[#ff9800]/10 text-[#ff9800]';
  return 'bg-[#f44336]/10 text-[#f44336]';
};

const addressText = (address: any) => {
  if (!address) return 'No address available';
  return [
    address.address_line_1,
    address.address_line_2,
    address.landmark,
    address.city,
    address.district,
    address.state,
    address.postal_code,
    address.country || address.country_code,
  ].filter(Boolean).join(', ');
};

export default function CustomerModal({
  customer,
  onClose,
  onStatusChanged,
}: {
  customer: Customer;
  onClose: () => void;
  onStatusChanged?: () => void;
}) {
  const [details, setDetails] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  async function loadDetails() {
    setLoading(true);
    try {
      const res = await getAdminBuyerDetails(customer.id);
      if (res.success) setDetails(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDetails();
  }, [customer.id]);

  if (!customer) return null;

  const buyer = details?.buyer;
  const currentStatus = buyer?.status || customer.rawStatus;
  const stats = details?.statistics || {};
  const latestDelivery = details?.latest_delivery;
  const orders = details?.orders || [];
  const payments = details?.payments || [];
  const addresses = details?.addresses || [];
  const activity = details?.recent_activity || [];
  const cart = details?.cart;
  const cartItems = [...(cart?.items || []), ...(cart?.invalid_items || [])];

  async function changeStatus(status: 'active' | 'blocked' | 'suspended') {
    setUpdatingStatus(true);
    try {
      await updateAdminBuyerStatus(customer.id, status, status === 'blocked' ? 'Admin banned customer account' : status === 'suspended' ? 'Admin placed customer account on hold' : 'Admin uplifted customer restriction');
      await loadDetails();
      onStatusChanged?.();
    } catch (e) {
      console.error(e);
      alert('Failed to update customer status');
    } finally {
      setUpdatingStatus(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-[1280px] h-[94vh] bg-[#000] rounded-xl flex flex-col overflow-hidden shadow-2xl border border-white/10">
        <div className="border-b border-white/5 shrink-0 px-8 py-6 flex justify-between items-start gap-6">
          <div className="flex items-center gap-5 min-w-0">
            <div className="w-16 h-16 rounded-full bg-[#111] border border-white/10 flex items-center justify-center text-white font-bold text-2xl shrink-0">
              {customer.avatar || 'U'}
            </div>
            <div className="min-w-0">
              <h2 className="text-2xl font-semibold text-white flex items-center gap-3 flex-wrap">
                {buyer?.full_name || customer.name}
                <span className={`inline-flex items-center px-2 py-1 rounded-[4px] text-[10px] font-bold tracking-widest uppercase ${statusClass(currentStatus)}`}>
                  {toTitleStatus(currentStatus)}
                </span>
              </h2>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-[#888]">
                <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> {buyer?.email || customer.email}</span>
                <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> {buyer?.phone_number || customer.phone}</span>
                <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {addressText(details?.default_address)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {currentStatus !== 'blocked' && (
              <button disabled={updatingStatus} onClick={() => changeStatus('blocked')} className="h-10 px-4 rounded-full bg-red-950/80 text-white text-xs font-bold flex items-center gap-2 disabled:opacity-50">
                <Ban className="w-4 h-4" /> Ban
              </button>
            )}
            {currentStatus === 'active' && (
              <button disabled={updatingStatus} onClick={() => changeStatus('suspended')} className="h-10 px-4 rounded-full bg-orange-950/80 text-white text-xs font-bold flex items-center gap-2 disabled:opacity-50">
                <PauseCircle className="w-4 h-4" /> Hold
              </button>
            )}
            {currentStatus !== 'active' && (
              <button disabled={updatingStatus} onClick={() => changeStatus('active')} className="h-10 px-4 rounded-full bg-white text-black text-xs font-bold flex items-center gap-2 disabled:opacity-50">
                <CheckCircle2 className="w-4 h-4" /> Uplift
              </button>
            )}
            <button onClick={onClose} className="p-2 hover:bg-[#111] rounded-full text-[#666] hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 bg-[#000]">
          {loading ? (
            <div className="h-full flex items-center justify-center text-[#666]">Loading customer details...</div>
          ) : (
            <div className="space-y-8">
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <Metric label="Orders" value={stats.order_count || customer.orders || 0} icon={ShoppingBag} />
                <Metric label="Lifetime Spend" value={formatCurrency(stats.total_order_value)} icon={CreditCard} />
                <Metric label="Average Order" value={formatCurrency(stats.average_order_value)} icon={Package} />
                <Metric label="Cart Items" value={stats.cart_item_count || 0} icon={ShoppingBag} />
                <Metric label="Favourites" value={stats.favourite_count || 0} icon={Heart} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Panel title="Account Details">
                  <InfoRow label="Buyer ID" value={buyer?.id || customer.id} />
                  <InfoRow label="Phone Verified" value={buyer?.phone_verified ? 'Yes' : 'No'} />
                  <InfoRow label="Joined" value={formatDate(buyer?.created_at || customer.joined)} />
                  <InfoRow label="Last Login" value={formatDateTime(buyer?.last_login_at)} />
                </Panel>

                <Panel title="Latest Delivery Details">
                  {latestDelivery ? (
                    <>
                      <InfoRow label="Order" value={latestDelivery.order_number} />
                      <InfoRow label="Shipping" value={latestDelivery.shipping_status || latestDelivery.order_status} />
                      <InfoRow label="Courier" value={latestDelivery.courier_provider || 'N/A'} />
                      <InfoRow label="Tracking" value={latestDelivery.tracking_number || 'N/A'} />
                      <InfoRow label="Address" value={addressText(latestDelivery)} />
                    </>
                  ) : (
                    <EmptyText text="No delivery record yet." />
                  )}
                </Panel>

                <Panel title="Risk & Restrictions">
                  <div className="flex items-start gap-3 rounded-lg border border-white/5 bg-[#050505] p-4">
                    <ShieldAlert className="w-5 h-5 text-[#888] shrink-0" />
                    <div>
                      <div className="text-white text-sm font-semibold">{toTitleStatus(currentStatus)}</div>
                      <div className="text-[#777] text-xs mt-1">
                        Banning or holding revokes all buyer sessions immediately. Login is blocked until the account is uplifted.
                      </div>
                    </div>
                  </div>
                </Panel>
              </div>

              <Panel title="Current Cart">
                {cartItems.length === 0 ? <EmptyText text="No items in cart." /> : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <MiniStat label="Unique Items" value={cart?.summary?.total_unique_items || 0} />
                      <MiniStat label="Total Qty" value={cart?.summary?.total_quantity || 0} />
                      <MiniStat label="Subtotal" value={formatCurrency(cart?.summary?.subtotal, cart?.summary?.currency)} />
                      <MiniStat label="Estimated Total" value={formatCurrency(cart?.summary?.estimated_total, cart?.summary?.currency)} />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {cartItems.map((item: any) => {
                        const isInvalid = !item.availability?.is_available;
                        const imageUrl = item.product?.primary_media?.url || item.variant?.image_url;
                        return (
                          <div key={item.id} className={`flex gap-3 rounded-lg border p-4 ${isInvalid ? 'border-red-500/20 bg-red-950/10' : 'border-white/5 bg-[#030303]'}`}>
                            {imageUrl ? (
                              <img src={imageUrl} alt={item.product?.title || 'Cart item'} className="w-16 h-16 rounded object-cover bg-[#111]" />
                            ) : (
                              <div className="w-16 h-16 rounded bg-[#111] flex items-center justify-center shrink-0">
                                <ShoppingBag className="w-5 h-5 text-[#555]" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <div className="text-white text-sm font-semibold truncate">{item.product?.title || 'Unknown Product'}</div>
                                  <div className="text-[#777] text-xs mt-1">{item.store?.name || 'Unknown Store'}</div>
                                </div>
                                <div className="text-white text-sm font-bold whitespace-nowrap">{formatCurrency(item.line_total, item.product?.currency || cart?.summary?.currency)}</div>
                              </div>
                              <div className="text-[#888] text-xs mt-3">
                                Qty {item.quantity} • Unit {formatCurrency(item.unit_price, item.product?.currency || cart?.summary?.currency)}
                              </div>
                              {item.variant?.title && <div className="text-[#777] text-xs mt-1">Variant: {item.variant.title}</div>}
                              {item.selected_options_snapshot && Object.keys(item.selected_options_snapshot).length > 0 && (
                                <div className="text-[#777] text-xs mt-1">
                                  {Object.entries(item.selected_options_snapshot).map(([k, v]) => `${k}: ${v}`).join(' • ')}
                                </div>
                              )}
                              <div className="flex items-center justify-between gap-3 mt-3">
                                <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded ${isInvalid ? 'bg-red-500/10 text-red-400' : 'bg-[#00ffc8]/10 text-[#00ffc8]'}`}>
                                  {isInvalid ? String(item.availability?.reason || 'Unavailable').replace(/_/g, ' ') : 'Available'}
                                </span>
                                <span className="text-[#777] text-[11px]">Stock: {item.inventory?.available_quantity ?? 'N/A'}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </Panel>

              <Panel title="Order History">
                {orders.length === 0 ? <EmptyText text="No orders yet." /> : (
                  <div className="overflow-hidden rounded-xl border border-white/5">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-[#080808]">
                        <tr>
                          <Th>Order</Th>
                          <Th>Date</Th>
                          <Th>Items</Th>
                          <Th>Amount</Th>
                          <Th>Payment</Th>
                          <Th>Status</Th>
                          <Th align="right">Details</Th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {orders.map((order: any) => (
                          <Fragment key={order.id}>
                            <tr className="hover:bg-white/[0.03]">
                              <td className="p-4 text-sm text-white font-medium">{order.order_number}</td>
                              <td className="p-4 text-xs text-[#888]">{formatDate(order.placed_at)}</td>
                              <td className="p-4 text-xs text-[#ccc]">{order.total_quantity}</td>
                              <td className="p-4 text-xs text-white font-bold">{formatCurrency(order.grand_total, order.currency)}</td>
                              <td className="p-4 text-xs text-[#ccc]">{order.payment_status}</td>
                              <td className="p-4 text-xs text-[#ccc]">{order.status}</td>
                              <td className="p-4 text-right">
                                <button onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)} className="text-[#888] hover:text-white">
                                  {expandedOrder === order.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                </button>
                              </td>
                            </tr>
                            {expandedOrder === order.id && (
                              <tr>
                                <td colSpan={7} className="p-5 bg-[#030303] border-l-2 border-white/20">
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {order.items?.map((item: any) => (
                                      <div key={item.id} className="flex gap-3 rounded-lg border border-white/5 p-3">
                                        {item.image_url ? <img src={item.image_url} alt={item.product_title} className="w-14 h-14 object-cover rounded bg-[#111]" /> : <div className="w-14 h-14 rounded bg-[#111]" />}
                                        <div className="min-w-0">
                                          <div className="text-white text-sm font-medium truncate">{item.product_title}</div>
                                          <div className="text-[#888] text-xs mt-1">Qty {item.quantity} • {formatCurrency(item.unit_final_price, order.currency)}</div>
                                          <div className="text-[#666] text-xs mt-1">{Object.entries(item.selected_options_snapshot || {}).map(([k, v]) => `${k}: ${v}`).join(' • ')}</div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </td>
                              </tr>
                            )}
                          </Fragment>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Panel>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Panel title="Saved Addresses">
                  {addresses.length === 0 ? <EmptyText text="No saved addresses." /> : (
                    <div className="space-y-3">
                      {addresses.map((address: any) => (
                        <div key={address.id} className="rounded-lg border border-white/5 p-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="text-white text-sm font-semibold flex items-center gap-2"><Home className="w-4 h-4" /> {address.address_type || 'Address'}</div>
                            {address.is_default_shipping && <span className="text-[9px] uppercase text-white bg-white/10 px-2 py-1 rounded">Default</span>}
                          </div>
                          <div className="text-[#aaa] text-sm leading-relaxed">{addressText(address)}</div>
                          <div className="text-[#777] text-xs mt-2">{address.full_name} • {address.phone_number}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </Panel>

                <Panel title="Payment Records">
                  {payments.length === 0 ? <EmptyText text="No payment records." /> : (
                    <div className="space-y-3">
                      {payments.map((payment: any) => (
                        <div key={payment.id} className="rounded-lg border border-white/5 p-4 flex items-center justify-between gap-4">
                          <div>
                            <div className="text-white text-sm font-semibold">{payment.order_number}</div>
                            <div className="text-[#777] text-xs mt-1">{payment.provider} • {formatDateTime(payment.created_at)}</div>
                          </div>
                          <div className="text-right">
                            <div className="text-white text-sm font-bold">{formatCurrency(payment.amount, payment.currency)}</div>
                            <div className="text-[#888] text-xs mt-1">{payment.status}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Panel>
              </div>

              <Panel title="Account Logs">
                {activity.length === 0 ? <EmptyText text="No account activity logged yet." /> : (
                  <div className="space-y-3">
                    {activity.map((event: any) => (
                      <div key={event.id} className="rounded-lg border border-white/5 p-4 flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#111] border border-white/10 flex items-center justify-center shrink-0">
                          <Activity className="w-4 h-4 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4">
                            <div className="text-white text-sm font-semibold">{event.event_type?.replace(/_/g, ' ')}</div>
                            <div className="text-[#666] text-xs whitespace-nowrap">{formatDateTime(event.created_at)}</div>
                          </div>
                          <div className="text-[#888] text-xs mt-1">
                            {[event.entity_type, event.entity_id].filter(Boolean).join(' • ') || 'Account event'}
                          </div>
                          {event.metadata && (
                            <pre className="mt-3 text-[11px] text-[#777] bg-[#050505] border border-white/5 rounded p-3 overflow-x-auto">{JSON.stringify(event.metadata, null, 2)}</pre>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value, icon: Icon }: { label: string; value: any; icon: any }) {
  return (
    <div className="bg-[#000] border-[3px] border-white/5 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <Icon className="w-4 h-4 text-[#888]" />
        <div className="text-white text-lg font-bold">{value}</div>
      </div>
      <div className="text-[#666] text-[10px] uppercase tracking-widest font-bold">{label}</div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: any }) {
  return (
    <section className="bg-[#000] border-[3px] border-white/5 rounded-xl p-6">
      <h3 className="text-white text-base font-semibold mb-5">{title}</h3>
      {children}
    </section>
  );
}

function InfoRow({ label, value }: { label: string; value: any }) {
  return (
    <div className="flex justify-between gap-4 border-b border-white/5 py-3 last:border-b-0">
      <span className="text-[#666] text-xs">{label}</span>
      <span className="text-white text-xs font-semibold text-right">{value || 'N/A'}</span>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: any }) {
  return (
    <div className="rounded-lg border border-white/5 bg-[#050505] p-3">
      <div className="text-[#666] text-[10px] uppercase tracking-widest font-bold">{label}</div>
      <div className="text-white text-sm font-semibold mt-1">{value}</div>
    </div>
  );
}

function EmptyText({ text }: { text: string }) {
  return <div className="text-[#666] text-sm py-4">{text}</div>;
}

function Th({ children, align = 'left' }: { children: any; align?: 'left' | 'right' }) {
  return <th className={`p-4 text-[10px] font-semibold text-[#888] uppercase tracking-wider ${align === 'right' ? 'text-right' : 'text-left'}`}>{children}</th>;
}
