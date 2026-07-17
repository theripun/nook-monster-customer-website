const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export const BUYER_EVENTS_URL = `${API_BASE_URL}/v1/buyer/events`;

export type BuyerSupportTicket = {
    id: string;
    category: string;
    subject: string;
    message: string;
    status: string;
    priority: string;
    admin_response: string | null;
    created_at: string;
    updated_at: string;
};

export async function getPublicProducts(limit: number = 24, sort: string = 'featured', cursor?: string) {
    const url = new URL(`${API_BASE_URL}/v1/public/products`);
    url.searchParams.append('limit', limit.toString());
    url.searchParams.append('sort', sort);
    if (cursor) {
        url.searchParams.append('cursor', cursor);
    }

    const response = await fetch(url.toString(), {
        cache: 'no-store' // Always fetch fresh data
    });

    if (!response.ok) {
        try { const d = await response.json(); if (typeof window !== 'undefined' && (d.message === 'Insufficient permissions' || response.status === 401 || response.status === 403)) window.dispatchEvent(new Event('auth-required')); return d; } catch (e) { return { success: false }; }
    }

    return response.json();
}

export async function getPublicProductByHandle(handle: string) {
    const response = await fetch(`${API_BASE_URL}/v1/public/products/${handle}`, {
        cache: 'no-store' // Always fetch fresh data
    });

    if (!response.ok) {
        try { const d = await response.json(); if (typeof window !== 'undefined' && (d.message === 'Insufficient permissions' || response.status === 401 || response.status === 403)) window.dispatchEvent(new Event('auth-required')); return d; } catch (e) { return { success: false }; }
    }

    return response.json();
}

export async function getRelatedProducts(handle: string, limit: number = 12) {
    const url = new URL(`${API_BASE_URL}/v1/public/products/${handle}/related`);
    url.searchParams.append('limit', limit.toString());

    const response = await fetch(url.toString(), {
        cache: 'no-store' // Always fetch fresh data
    });

    if (!response.ok) {
        try { const d = await response.json(); if (typeof window !== 'undefined' && (d.message === 'Insufficient permissions' || response.status === 401 || response.status === 403)) window.dispatchEvent(new Event('auth-required')); return d; } catch (e) { return { success: false }; }
    }

    return response.json();
}

export async function checkDeliveryOption(handle: string, pincode: string) {
    const url = new URL(`${API_BASE_URL}/v1/public/products/${handle}/delivery-options`);
    url.searchParams.append('pincode', pincode);

    const response = await fetch(url.toString(), {
        cache: 'no-store' // Delivery options might change or be specific
    });

    if (!response.ok) {
        try { const d = await response.json(); if (typeof window !== 'undefined' && (d.message === 'Insufficient permissions' || response.status === 401 || response.status === 403)) window.dispatchEvent(new Event('auth-required')); return d; } catch (e) { return { success: false }; }
    }

    return response.json();
}

export async function getStoreProducts(storeHandle: string, limit: number = 24, sort: string = 'featured', cursor?: string) {
    const url = new URL(`${API_BASE_URL}/v1/public/stores/${storeHandle}/products`);
    url.searchParams.append('limit', limit.toString());
    url.searchParams.append('sort', sort);
    if (cursor) {
        url.searchParams.append('cursor', cursor);
    }

    const response = await fetch(url.toString(), {
        cache: 'no-store' // Always fetch fresh data
    });

    if (!response.ok) {
        try { const d = await response.json(); if (typeof window !== 'undefined' && (d.message === 'Insufficient permissions' || response.status === 401 || response.status === 403)) window.dispatchEvent(new Event('auth-required')); return d; } catch (e) { return { success: false }; }
    }

    return response.json();
}

// Cart & Checkout APIs
export async function resolveVariant(productId: string, options: any) {
    const response = await fetch(`${API_BASE_URL}/v1/public/products/${productId}/resolve-variant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ selected_options: options })
    });
    if (!response.ok) {
        try { const d = await response.json(); if (typeof window !== 'undefined' && (d.message === 'Insufficient permissions' || response.status === 401 || response.status === 403)) window.dispatchEvent(new Event('auth-required')); return d; } catch (e) { return { success: false }; }
    }
    return response.json();
}

export async function getBag() {
    const response = await fetch(`${API_BASE_URL}/v1/buyer/bag`, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store'
    });
    if (!response.ok) {
        try { const d = await response.json(); if (typeof window !== 'undefined' && (d.message === 'Insufficient permissions' || response.status === 401 || response.status === 403)) window.dispatchEvent(new Event('auth-required')); return d; } catch (e) { return { success: false }; }
    }
    return response.json();
}

export async function addToBag(productId: string, variantId: string | null, quantity: number, customisations: any = [], selectedOptions?: any) {
    const response = await fetch(`${API_BASE_URL}/v1/buyer/bag/items`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: productId, variant_id: variantId, quantity, customisations, selected_options: selectedOptions })
    });
    if (!response.ok) {
        try { const d = await response.json(); if (typeof window !== 'undefined' && (d.message === 'Insufficient permissions' || response.status === 401 || response.status === 403)) window.dispatchEvent(new Event('auth-required')); return d; } catch (e) { return { success: false, message: (e as any).message }; }
    }
    return response.json();
}

export async function updateBagItemQuantity(bagItemId: string, quantity: number) {
    const response = await fetch(`${API_BASE_URL}/v1/buyer/bag/items/${bagItemId}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity })
    });
    if (!response.ok) {
        try { const d = await response.json(); if (typeof window !== 'undefined' && (d.message === 'Insufficient permissions' || response.status === 401 || response.status === 403)) window.dispatchEvent(new Event('auth-required')); return d; } catch (e) { return { success: false }; }
    }
    return response.json();
}

export async function removeBagItem(bagItemId: string) {
    const response = await fetch(`${API_BASE_URL}/v1/buyer/bag/items/${bagItemId}`, {
        method: 'DELETE',
        credentials: 'include',
    });
    if (!response.ok) {
        try { const d = await response.json(); if (typeof window !== 'undefined' && (d.message === 'Insufficient permissions' || response.status === 401 || response.status === 403)) window.dispatchEvent(new Event('auth-required')); return d; } catch (e) { return { success: false }; }
    }
    return response.json();
}

export async function previewCheckout(addressId?: string, bagItemIds?: string[]) {
    const response = await fetch(`${API_BASE_URL}/v1/buyer/checkout/preview`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address_id: addressId, cart_item_ids: bagItemIds })
    });
    if (!response.ok) {
        try { const d = await response.json(); if (typeof window !== 'undefined' && (d.message === 'Insufficient permissions' || response.status === 401 || response.status === 403)) window.dispatchEvent(new Event('auth-required')); return d; } catch (e) { return { success: false, message: (e as any).message }; }
    }
    return response.json();
}

export async function placeOrder(addressId: string, idempotencyKey: string, cartItemIds?: string[], paymentMethod: string = 'simulated', email?: string) {
    const response = await fetch(`${API_BASE_URL}/v1/buyer/orders`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
        body: JSON.stringify({ address_id: addressId, cart_item_ids: cartItemIds, payment_method: paymentMethod, email })
    });
    if (!response.ok) {
        try { const d = await response.json(); if (typeof window !== 'undefined' && (d.message === 'Insufficient permissions' || response.status === 401 || response.status === 403)) window.dispatchEvent(new Event('auth-required')); return d; } catch (e) { return { success: false, message: (e as any).message }; }
    }
    return response.json();
}

export async function simulatePaymentSuccess(orderId: string, idempotencyKey: string) {
    const response = await fetch(`${API_BASE_URL}/v1/buyer/orders/${orderId}/payments/simulate-success`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
        body: JSON.stringify({})
    });
    if (!response.ok) {
        try { const d = await response.json(); if (typeof window !== 'undefined' && (d.message === 'Insufficient permissions' || response.status === 401 || response.status === 403)) window.dispatchEvent(new Event('auth-required')); return d; } catch (e) { return { success: false }; }
    }
    return response.json();
}

export async function getBuyerOrders() {
    const response = await fetch(`${API_BASE_URL}/v1/buyer/orders`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
    });
    if (!response.ok) {
        try { const d = await response.json(); if (typeof window !== 'undefined' && (d.message === 'Insufficient permissions' || response.status === 401 || response.status === 403)) window.dispatchEvent(new Event('auth-required')); return d; } catch (e) { return { success: false, message: (e as any).message }; }
    }
    return response.json();
}

export async function downloadBuyerOrderReceipt(orderId: string) {
    const response = await fetch(`${API_BASE_URL}/v1/buyer/orders/${orderId}/receipt.pdf`, {
        method: 'GET',
        credentials: 'include'
    });
    if (!response.ok) {
        try { const d = await response.json(); if (typeof window !== 'undefined' && (d.message === 'Insufficient permissions' || response.status === 401 || response.status === 403)) window.dispatchEvent(new Event('auth-required')); return { success: false, message: d.message || 'Receipt download failed.' }; } catch (e) { return { success: false, message: (e as any).message }; }
    }
    const blob = await response.blob();
    const disposition = response.headers.get('Content-Disposition') || "";
    const match = disposition.match(/filename="([^"]+)"/);
    return {
        success: true,
        blob,
        filename: match?.[1] || `nook-receipt-${orderId}.pdf`
    };
}

export async function requestOrderItemReturn(orderId: string, itemId: string, reason: string) {
    const response = await fetch(`${API_BASE_URL}/v1/buyer/orders/${orderId}/items/${itemId}/return`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason })
    });
    if (!response.ok) {
        try { const d = await response.json(); if (typeof window !== 'undefined' && (d.message === 'Insufficient permissions' || response.status === 401 || response.status === 403)) window.dispatchEvent(new Event('auth-required')); return d; } catch (e) { return { success: false, message: (e as any).message }; }
    }
    return response.json();
}

export async function cancelOrderItem(orderId: string, itemId: string, reason?: string) {
    const response = await fetch(`${API_BASE_URL}/v1/buyer/orders/${orderId}/items/${itemId}/cancel`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason })
    });
    if (!response.ok) {
        try { const d = await response.json(); if (typeof window !== 'undefined' && (d.message === 'Insufficient permissions' || response.status === 401 || response.status === 403)) window.dispatchEvent(new Event('auth-required')); return d; } catch (e) { return { success: false, message: (e as any).message }; }
    }
    return response.json();
}

export async function createBuyerOrderComplaint(storeOrderId: string, subject: string, message: string) {
    const response = await fetch(`${API_BASE_URL}/v1/buyer/store-orders/${storeOrderId}/complaints`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, message })
    });
    if (!response.ok) {
        try { const d = await response.json(); if (typeof window !== 'undefined' && (d.message === 'Insufficient permissions' || response.status === 401 || response.status === 403)) window.dispatchEvent(new Event('auth-required')); return d; } catch (e) { return { success: false, message: (e as any).message }; }
    }
    return response.json();
}

export async function getBuyerSupportTickets() {
    const response = await fetch(`${API_BASE_URL}/v1/buyer/support/tickets`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
    });
    if (!response.ok) {
        try { const d = await response.json(); if (typeof window !== 'undefined' && (d.message === 'Insufficient permissions' || response.status === 401 || response.status === 403)) window.dispatchEvent(new Event('auth-required')); return d; } catch (e) { return { success: false, message: (e as any).message }; }
    }
    return response.json();
}

export async function createBuyerSupportTicket(payload: { category: string; subject: string; message: string; priority?: string; context?: Record<string, unknown> }) {
    const response = await fetch(`${API_BASE_URL}/v1/buyer/support/tickets`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    if (!response.ok) {
        try { const d = await response.json(); if (typeof window !== 'undefined' && (d.message === 'Insufficient permissions' || response.status === 401 || response.status === 403)) window.dispatchEvent(new Event('auth-required')); return d; } catch (e) { return { success: false, message: (e as any).message }; }
    }
    return response.json();
}

export async function submitOrderItemFeedback(orderId: string, itemId: string, payload: { feedback: string; rating?: number }) {
    const response = await fetch(`${API_BASE_URL}/v1/buyer/orders/${orderId}/items/${itemId}/feedback`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    if (!response.ok) {
        try { const d = await response.json(); if (typeof window !== 'undefined' && (d.message === 'Insufficient permissions' || response.status === 401 || response.status === 403)) window.dispatchEvent(new Event('auth-required')); return d; } catch (e) { return { success: false, message: (e as any).message }; }
    }
    return response.json();
}

export async function getProductStock(productId: string, variantId?: string) {
    const url = new URL(`${API_BASE_URL}/v1/public/products/${productId}/stock`);
    if (variantId) {
        url.searchParams.append('variant_id', variantId);
    }

    const response = await fetch(url.toString(), {
        cache: 'no-store' // Never cache stock info - always get real-time data
    });

    if (!response.ok) {
        try { const d = await response.json(); if (typeof window !== 'undefined' && (d.message === 'Insufficient permissions' || response.status === 401 || response.status === 403)) window.dispatchEvent(new Event('auth-required')); return d; } catch (e) { return { success: false }; }
    }

    return response.json();
}
