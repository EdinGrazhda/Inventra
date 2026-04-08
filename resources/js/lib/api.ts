/** Read a cookie value by name. Laravel sets XSRF-TOKEN on every response. */
function getCookie(name: string): string {
    const match = document.cookie.match(
        new RegExp(
            '(?:^|; )' +
                name.replace(/[$()*+.?[\\\]^{|}]/g, '\\$&') +
                '=([^;]*)',
        ),
    );
    return match ? decodeURIComponent(match[1]) : '';
}

type ApiMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export async function apiFetch<T = unknown>(
    url: string,
    method: ApiMethod = 'GET',
    body?: object,
): Promise<T> {
    const response = await fetch(url, {
        method,
        credentials: 'same-origin',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            'X-XSRF-TOKEN': getCookie('XSRF-TOKEN'),
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw data;
    }

    if (response.status === 204) return undefined as T;
    return response.json() as Promise<T>;
}
