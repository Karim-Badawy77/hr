import { request } from './employees.js';

function withQuery(path, query) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item != null && item !== '') search.append(key, item);
    }
  }
  return path + '?' + search;
}

const groupPath = id => '/groups/' + encodeURIComponent(id);

function send(path, method, body) {
  return request(path, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
}

export const getDirectory = query => request(withQuery('/directory', query));
export const getActivity = query => request(withQuery('/directory/activity', query));
export const getDirectoryChoices = () => request('/directory/filters');
export const getGroups = () => request('/groups');
export const getGroup = id => request(groupPath(id));
export const createGroup = body => send('/groups', 'POST', body);
export const editGroup = (id, body) => send(groupPath(id), 'PATCH', body);
export const deleteGroup = id => send(groupPath(id), 'DELETE');
export const addMembers = (id, memberIds) => send(groupPath(id) + '/members', 'POST', { memberIds });
export const removeMember = (id, employeeId) => send(groupPath(id) + '/members/' + encodeURIComponent(employeeId), 'DELETE');
