const KEY = "examication_bookmarks";

export function getBookmarks() {
  const raw = localStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : [];
}

export function saveBookmarks(list) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function isBookmarked(questionId) {
  return getBookmarks().some(b => b.questionId === questionId);
}

export function toggleBookmark(item) {
  const list = getBookmarks();

  const exists = list.find(b => b.questionId === item.questionId);

  if (exists) {
    const updated = list.filter(b => b.questionId !== item.questionId);
    saveBookmarks(updated);
    return false;
  } else {
    list.push(item);
    saveBookmarks(list);
    return true;
  }
}
