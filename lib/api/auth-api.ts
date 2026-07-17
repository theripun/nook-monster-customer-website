const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export async function requestOtp(phoneNumber: string, countryCode: string = '+91') {
    const response = await fetch(`${API_BASE_URL}/v1/auth/buyer/request-otp`, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            phone_number: phoneNumber,
            country_code: countryCode
        })
    });

    if (!response.ok) {
        try { return await response.json(); } catch (e) { return { success: false }; }
    }

    return response.json();
}

export async function verifyOtp(verificationId: string, otp: string) {
    const response = await fetch(`${API_BASE_URL}/v1/auth/buyer/verify-otp`, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            verification_id: verificationId,
            otp: otp
        })
    });

    if (!response.ok) {
        try { return await response.json(); } catch (e) { return { success: false }; }
    }

    return response.json();
}

export async function logout() {
    const response = await fetch(`${API_BASE_URL}/v1/auth/buyer/logout`, {
        method: 'POST',
        credentials: 'include',
    });

    if (!response.ok) {
        try { return await response.json(); } catch (e) { return { success: false }; }
    }

    return response.json();
}

export async function getMe() {
    const response = await fetch(`${API_BASE_URL}/v1/buyer/me`, {
        method: 'GET',
        credentials: 'include',
    });

    if (!response.ok) {
        try { return await response.json(); } catch (e) { return { success: false }; }
    }

    return response.json();
}

export async function addAddress(data: {
    full_name: string;
    phone_number: string;
    address_line_1: string;
    address_line_2?: string;
    landmark?: string;
    city: string;
    district: string;
    state: string;
    postal_code: string;
    country_code?: string;
    address_type?: string;
}) {
    const response = await fetch(`${API_BASE_URL}/v1/buyer/addresses`, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            ...data,
            country_code: data.country_code || 'IN',
            address_type: data.address_type || 'home',
            is_default_shipping: true,
            is_default_billing: true
        })
    });

    if (!response.ok) {
        try { return await response.json(); } catch (e) { return { success: false }; }
    }

    return response.json();
}
