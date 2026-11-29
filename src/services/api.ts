import type {
  AdminCommunitySnapshot,
  CommunityBan,
  CommunityComment,
  CommunityContentType,
  CommunityFeed,
  CustomQrItem,
  FullSiteDatabase,
  GuestbookMessage,
  GuestbookStatus,
  MediaAsset,
  SiteContentBundle,
} from '../types/site';

export interface PublicSiteResponse {
  content: SiteContentBundle;
  guestbook: GuestbookMessage[];
  analyticsSummary: {
    totalVisits: number;
  };
  isDraftPreview: boolean;
}

export interface AuthStatusResponse {
  hasEnvPassword: boolean;
  hasClaimedPassword: boolean;
  requiresSetup: boolean;
  authenticated: boolean;
}

function authHeaders(token: string | null): HeadersInit {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function handleJson<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'حدث خطأ أثناء الاتصال بالخادم.');
  }
  return data;
}

export const api = {
  async fetchPublicSite(previewDraft = false, token: string | null = null): Promise<PublicSiteResponse> {
    const url = previewDraft ? '/api/site?preview=draft' : '/api/site';
    const res = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return handleJson<PublicSiteResponse>(res);
  },

  async recordVisit(): Promise<void> {
    await fetch('/api/analytics/visit', { method: 'POST' }).catch(() => undefined);
  },

  async recordSocialClick(socialId: string): Promise<void> {
    await fetch('/api/analytics/click', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ socialId }),
    }).catch(() => undefined);
  },

  async recordVideoView(videoId: string): Promise<void> {
    await fetch('/api/analytics/video-view', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ videoId }),
    }).catch(() => undefined);
  },

  async submitGuestbook(payload: {
    authorName: string;
    authorLocation?: string;
    message: string;
  }): Promise<{ ok: boolean; notice: string }> {
    const res = await fetch('/api/guestbook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return handleJson(res);
  },

  async getAuthStatus(token: string | null): Promise<AuthStatusResponse> {
    const res = await fetch('/api/admin/auth/status', {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return handleJson(res);
  },

  async setupAdminPassword(password: string): Promise<{ token: string }> {
    const res = await fetch('/api/admin/auth/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    return handleJson(res);
  },

  async loginAdmin(password: string): Promise<{ token: string }> {
    const res = await fetch('/api/admin/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    return handleJson(res);
  },

  async changeAdminPassword(token: string, currentPassword: string, newPassword: string): Promise<void> {
    const res = await fetch('/api/admin/auth/change-password', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    await handleJson(res);
  },

  async fetchAdminDb(token: string): Promise<FullSiteDatabase> {
    const res = await fetch('/api/admin/db', {
      headers: authHeaders(token),
    });
    return handleJson(res);
  },

  async updateDraft(token: string, partial: Partial<SiteContentBundle>): Promise<FullSiteDatabase> {
    const res = await fetch('/api/admin/draft', {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(partial),
    });
    return handleJson(res);
  },

  async publishDraft(token: string): Promise<FullSiteDatabase> {
    const res = await fetch('/api/admin/publish', {
      method: 'POST',
      headers: authHeaders(token),
    });
    return handleJson(res);
  },

  async discardDraft(token: string): Promise<FullSiteDatabase> {
    const res = await fetch('/api/admin/discard-draft', {
      method: 'POST',
      headers: authHeaders(token),
    });
    return handleJson(res);
  },

  async uploadMedia(
    token: string,
    payload: { dataUrl: string; name: string; folder: string },
  ): Promise<{ asset: MediaAsset; db: FullSiteDatabase }> {
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    });
    return handleJson(res);
  },

  async deleteMedia(token: string, id: string): Promise<FullSiteDatabase> {
    const res = await fetch(`/api/admin/media/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    });
    return handleJson(res);
  },

  async updateGuestbookStatus(token: string, id: string, status: GuestbookStatus): Promise<FullSiteDatabase> {
    const res = await fetch(`/api/admin/guestbook/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: authHeaders(token),
      body: JSON.stringify({ status }),
    });
    return handleJson(res);
  },

  async deleteGuestbookMessage(token: string, id: string): Promise<FullSiteDatabase> {
    const res = await fetch(`/api/admin/guestbook/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    });
    return handleJson(res);
  },

  async createCustomQr(token: string, item: Omit<CustomQrItem, 'id' | 'createdAt'>): Promise<FullSiteDatabase> {
    const res = await fetch('/api/admin/qrs', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(item),
    });
    return handleJson(res);
  },

  async deleteCustomQr(token: string, id: string): Promise<FullSiteDatabase> {
    const res = await fetch(`/api/admin/qrs/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    });
    return handleJson(res);
  },

  async resetAnalytics(token: string): Promise<FullSiteDatabase> {
    const res = await fetch('/api/admin/analytics/reset', {
      method: 'POST',
      headers: authHeaders(token),
    });
    return handleJson(res);
  },

  async importFullDatabase(token: string, data: FullSiteDatabase): Promise<FullSiteDatabase> {
    const res = await fetch('/api/admin/import', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(data),
    });
    return handleJson(res);
  },

  async fetchCommunity(contentType: CommunityContentType, contentId: string): Promise<CommunityFeed> {
    const res = await fetch(`/api/community/${contentType}/${encodeURIComponent(contentId)}`);
    return handleJson(res);
  },

  async submitCommunityComment(
    contentType: CommunityContentType,
    contentId: string,
    payload: { authorName: string; body: string; parentId?: string; website?: string },
  ): Promise<{ status: 'pending' | 'approved'; notice: string }> {
    const res = await fetch(`/api/community/${contentType}/${encodeURIComponent(contentId)}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return handleJson(res);
  },

  async toggleCommunityLike(
    contentType: CommunityContentType,
    contentId: string,
  ): Promise<{ liked: boolean; likeCount: number }> {
    const res = await fetch(`/api/community/${contentType}/${encodeURIComponent(contentId)}/like`, {
      method: 'POST',
    });
    return handleJson(res);
  },

  async reportCommunityComment(id: string): Promise<{ ok: true }> {
    const res = await fetch(`/api/community/comments/${encodeURIComponent(id)}/report`, { method: 'POST' });
    return handleJson(res);
  },

  async fetchAdminCommunity(token: string): Promise<AdminCommunitySnapshot> {
    const res = await fetch('/api/admin/community', { headers: authHeaders(token) });
    return handleJson(res);
  },

  async fetchCommunityNotifications(token: string): Promise<{
    pendingComments: number;
    reportedComments: number;
    pendingMessages: number;
    newComments: number;
    newReplies: number;
    total: number;
  }> {
    const res = await fetch('/api/admin/community/notifications', { headers: authHeaders(token) });
    return handleJson(res);
  },

  async banCommunityCommentAuthor(token: string, id: string, reason: string): Promise<CommunityBan> {
    const res = await fetch(`/api/admin/community/${encodeURIComponent(id)}/ban`, {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify({ reason }),
    });
    return handleJson(res);
  },

  async removeCommunityBan(token: string, banId: string): Promise<{ deleted: number }> {
    const res = await fetch(`/api/admin/community/bans/${encodeURIComponent(banId)}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    });
    return handleJson(res);
  },

  async replyToCommunityComment(token: string, id: string, body: string): Promise<CommunityComment> {
    const res = await fetch(`/api/admin/community/${encodeURIComponent(id)}/reply`, {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify({ body }),
    });
    return handleJson(res);
  },

  async moderateCommunityComment(
    token: string,
    id: string,
    patch: { status?: string; isPinned?: boolean },
  ): Promise<CommunityComment> {
    const res = await fetch(`/api/admin/community/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: authHeaders(token),
      body: JSON.stringify(patch),
    });
    return handleJson(res);
  },

  async deleteCommunityComment(token: string, id: string): Promise<{ deleted: number }> {
    const res = await fetch(`/api/admin/community/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    });
    return handleJson(res);
  },
};
