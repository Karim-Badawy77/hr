const baseUrl = import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? "http://localhost:3000/hr" : "/hr");

export async function request(path, options = {}) {
    const response = await fetch(`${baseUrl}${path}`, options);
    const result =
        response.status === 204
            ? null
            : await response.json().catch(() => null);
    if (!response.ok)
        throw new Error(result?.error || "تعذر إتمام الطلب، حاول مرة أخرى");
    return result;
}

export const getRanks = () => request("/ranks");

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
