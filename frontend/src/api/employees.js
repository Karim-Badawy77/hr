const baseUrl = '/hr';

export async function request(path, options = {}) {
    const { download, ...fetchOptions } = options;
    const response = await fetch(baseUrl + path, fetchOptions);
    if (response.ok && download) return response.blob();
    const result = response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok) {
        if (response.status === 401 && !path.startsWith('/auth/')) {
            window.dispatchEvent(new Event('hr-session-ended'));
        }
        const error = new Error(result?.error || 'تعذر إتمام الطلب، حاول مرة أخرى');
        error.status = response.status;
        throw error;
    }
    return result;
}

export const getRanks = () => request("/ranks");
export const getMilitaryQualifications = () => request("/military-qualifications");

export const getEmployee = (id) =>
    request(`/employees/${encodeURIComponent(id)}`);

export const createEmployee = (data) =>
    request("/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });

export const updateEmployee = (id, data) =>
    request(`/employees/${encodeURIComponent(id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });

export const deleteEmployee = (id) =>
    request(`/employees/${encodeURIComponent(id)}`, { method: "DELETE" });

export const uploadImage = (id, file) => {
    const body = new FormData();
    body.append("image", file);
    return request(`/employees/${encodeURIComponent(id)}/image`, {
        method: "POST",
        body,
    });
};
