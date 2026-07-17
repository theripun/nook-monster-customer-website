import React from 'react';
import { User, ChevronDown, ChevronUp } from 'lucide-react';
import OrderCard, { OrderData } from './OrderCard';

interface CustomerGroupCardProps {
  orders: OrderData[];
}

export default function CustomerGroupCard({ orders }: CustomerGroupCardProps) {
  const [isExpanded, setIsExpanded] = React.useState(true);

  if (orders.length === 0) return null;

  const customer = orders[0].customer;

  // Extract unique sellers across all orders for this customer
  const uniqueSellers = Array.from(new Set(
    orders.flatMap(o => o.storeOrders?.map(so => so.storeName) || [])
  ));

  return (
    <div className="mb-12">
      {/* Customer Header */}
      <div className="bg-[#111] border-[3px] border-white/5 rounded-t-2xl p-6 flex items-center justify-between cursor-pointer hover:bg-[#1a1a1a] transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}>
        <div className="flex items-center gap-5">
          <div className="w-14 h-14 rounded-full bg-black border-[3px] border-white/10 flex items-center justify-center shrink-0">
            <User className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-white text-xl font-bold">{customer.name}</h3>
            <p className="text-[#888] text-sm mt-1">
              <span className="text-white font-medium">{orders.length} active orders</span> from {uniqueSellers.length} different sellers.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right mr-4 hidden md:block">
            <div className="text-[#666] text-[10px] font-bold uppercase tracking-widest mb-1">Customer Type</div>
            <div className="text-[#fff] text-sm font-medium">{customer.type}</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-black border border-white/5 flex items-center justify-center">
            {isExpanded ? <ChevronUp className="w-5 h-5 text-white" /> : <ChevronDown className="w-5 h-5 text-white" />}
          </div>
        </div>
      </div>

      {/* Grouped Orders List */}
      {isExpanded && (
        <div className="bg-black/50 border-x-[3px] border-b-[3px] border-white/5 rounded-b-2xl p-6 space-y-6">
          {orders.map(order => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
