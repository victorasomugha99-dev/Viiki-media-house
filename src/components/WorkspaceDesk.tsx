import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Mail,
  FileText,
  RefreshCw,
  Send,
  Archive,
  Trash2,
  Plus,
  Download,
  Upload,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  LogOut,
  Search,
  Inbox,
  X,
  Newspaper,
} from 'lucide-react';
import type { NewsStory, NewsletterSubscriber } from '../types/vikis';
import {
  clearWorkspaceAccessToken,
  getWorkspaceAccessToken,
  googleWorkspaceSignIn,
  initWorkspaceAuth,
  workspaceSignOut,
} from '../lib/googleWorkspaceAuth';
import { GoogleSignInButton } from './GoogleSignInButton';

interface WorkspaceDeskProps {
  stories: NewsStory[];
  subscribers: NewsletterSubscriber[];
  onRefreshState: () => Promise<void>;
}

interface GmailMessageSummary {
  id: string;
  threadId: string;
  labelIds: string[];
  snippet: string;
  subject: string;
  from: string;
  to: string;
  date: string;
  bodyText: string;
  isUnread: boolean;
}

interface GoogleDocFile {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

interface LoadedGoogleDoc {
  documentId: string;
  title: string;
  paragraphs: string[];
  endIndex: number;
  webViewLink?: string;
}

interface PendingConfirmation {
  title: string;
  description: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => Promise<void>;
}

function decodeBase64UrlUtf8(data: string): string {
  try {
    const normalized = data.replace(/-/g, '+').replace(/_/g, '/');
    const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
    const bin = atob(normalized + pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return '';
  }
}

function encodeBase64UrlUtf8(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function stripHtmlToPlainText(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return (doc.body.textContent || '').replace(/\s+\n/g, '\n').trim();
}

interface GmailPayloadPart {
  mimeType?: string;
  body?: { data?: string };
  parts?: GmailPayloadPart[];
}

function extractPlainTextFromPayload(payload?: GmailPayloadPart): string {
  if (!payload) return '';
  if (payload.mimeType === 'text/plain' && payload.body?.data) {
    return decodeBase64UrlUtf8(payload.body.data);
  }
  if (Array.isArray(payload.parts)) {
    for (const part of payload.parts) {
      const plain = extractPlainTextFromPayload(part);
      if (plain) return plain;
    }
  }
  if (payload.mimeType === 'text/html' && payload.body?.data) {
    return stripHtmlToPlainText(decodeBase64UrlUtf8(payload.body.data));
  }
  if (payload.body?.data) {
    return decodeBase64UrlUtf8(payload.body.data);
  }
  return '';
}

function safeHttpsUrl(url?: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:') return parsed.toString();
    return null;
  } catch {
    return null;
  }
}

const EMAIL_PRESETS = [
  {
    label: 'Press Enquiry Reply',
    subject: 'Re: Vikis Media House Editorial & Press Desk',
    body: `Dear Correspondent / PR Team,\n\nThank you for contacting Vikis Media House (Umuahia, Abia State · Nigeria & Global Desk).\n\nPlease share primary documentation, verifiable dates, and spokesperson contact details so our human editorial desk can review your submission.\n\nWarm regards,\nVictor Uchechukwu Asomugha\nVikis Media House\nTel: 08120498966 · 09017134610 · 08139960254`,
  },
  {
    label: 'Advertiser Rate Card Pitch',
    subject: 'Vikis Media House Commercial Partnership & Media Kit',
    body: `Dear Partnerships Team,\n\nVikis Media House delivers verified Nigerian, Pan-African, and international reporting alongside Vikis TV digital broadcasts.\n\nWe would welcome a brief call this week to share our commercial slots, clearly labelled sponsored features, and diaspora briefing placements.\n\nBest regards,\nVikis Commercial Desk\n08120498966 · victorasomugha99@gmail.com`,
  },
];

export const WorkspaceDesk: React.FC<WorkspaceDeskProps> = ({
  stories,
  subscribers,
  onRefreshState,
}) => {
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [subTab, setSubTab] = useState<'gmail' | 'docs' | 'newsletter'>('gmail');
  const [statusBanner, setStatusBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirmation | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  // Gmail state
  const [gmailFilter, setGmailFilter] = useState<'INBOX' | 'UNREAD' | 'SENT' | 'DRAFT'>('INBOX');
  const [gmailQuery, setGmailQuery] = useState('');
  const [gmailMessages, setGmailMessages] = useState<GmailMessageSummary[]>([]);
  const [gmailLoading, setGmailLoading] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState<GmailMessageSummary | null>(null);

  // Gmail composer state
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [showComposer, setShowComposer] = useState(false);

  // Morning Briefing Newsletter state
  const [briefingSubject, setBriefingSubject] = useState(
    `Vikis Morning Briefing — ${new Date().toISOString().slice(0, 10)}`
  );
  const [briefingBody, setBriefingBody] = useState('');
  const [extraRecipient, setExtraRecipient] = useState('victorasomugha99@gmail.com');

  // Google Docs state
  const [docsList, setDocsList] = useState<GoogleDocFile[]>([]);
  const [docsLoading, setDocsLoading] = useState(false);
  const [docsSearch, setDocsSearch] = useState('');
  const [activeDoc, setActiveDoc] = useState<LoadedGoogleDoc | null>(null);
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocInitialText, setNewDocInitialText] = useState('');
  const [appendText, setAppendText] = useState('');
  const [exportStoryId, setExportStoryId] = useState(stories[0]?.id || '');

  const generateBriefingFromVerified = useCallback(() => {
    const verifiedTop = stories
      .filter((s) => s.workflowStage === 'Published' && s.humanVerified)
      .slice(0, 5);
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const lines = [
      'VIKIS MEDIA HOUSE — MORNING BRIEFING',
      'Inform. Educate. Entertain. | Trusted News. Global Perspective.',
      'Headquarters: Umuahia, Abia State, Nigeria',
      '====================================================',
      '',
      ...verifiedTop.flatMap((st, i) => [
        `${i + 1}. [${st.category.toUpperCase()}] ${st.title}`,
        `   ${st.deck}`,
        `   Source/Link: ${st.wixUrl || `${origin}/?story=${encodeURIComponent(st.id)}`}`,
        '',
      ]),
      '----------------------------------------------------',
      'You are receiving this verified briefing from Vikis Media House.',
      'Contact Newsroom: news@vikismediahouse.com · 08120498966',
    ];
    setBriefingBody(lines.join('\n'));
  }, [stories]);

  useEffect(() => {
    if (!briefingBody) {
      generateBriefingFromVerified();
    }
  }, [briefingBody, generateBriefingFromVerified]);

  useEffect(() => {
    const unsub = initWorkspaceAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
      },
      (signedInUser) => {
        setUser(signedInUser);
        setToken(null);
        setNeedsAuth(true);
      }
    );
    return () => unsub();
  }, []);

  const requireToken = useCallback(async (): Promise<string | null> => {
    const current = token || (await getWorkspaceAccessToken());
    if (!current) {
      setNeedsAuth(true);
      setStatusBanner({
        type: 'err',
        text: 'Your Google Workspace session expired. Please sign in again to continue.',
      });
      return null;
    }
    return current;
  }, [token]);

  const handleUnauthorizedResponse = useCallback(() => {
    clearWorkspaceAccessToken();
    setToken(null);
    setNeedsAuth(true);
    setStatusBanner({
      type: 'err',
      text: 'Google Workspace token expired or lacks consent. Please click Sign in with Google again.',
    });
  }, []);

  const loadGmailMessages = useCallback(
    async (explicitToken?: string) => {
      const activeToken = explicitToken || (await requireToken());
      if (!activeToken) return;
      setGmailLoading(true);
      setStatusBanner(null);
      try {
        const params = new URLSearchParams({ maxResults: '12' });
        if (gmailFilter !== 'UNREAD') {
          params.set('labelIds', gmailFilter);
        }
        const effectiveQuery =
          gmailFilter === 'UNREAD'
            ? `is:unread ${gmailQuery.trim()}`.trim()
            : gmailQuery.trim();
        if (effectiveQuery) {
          params.set('q', effectiveQuery);
        }

        const listRes = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages?${params.toString()}`,
          { headers: { Authorization: `Bearer ${activeToken}` } }
        );
        if (listRes.status === 401) {
          handleUnauthorizedResponse();
          return;
        }
        if (!listRes.ok) {
          const errJson = await listRes.json().catch(() => ({}));
          throw new Error(errJson?.error?.message || `Gmail request failed (${listRes.status})`);
        }
        const listData = (await listRes.json()) as {
          messages?: Array<{ id: string; threadId: string }>;
        };
        const ids = (listData.messages || []).slice(0, 12);

        const detailed = await Promise.all(
          ids.map(async (item) => {
            const msgRes = await fetch(
              `https://gmail.googleapis.com/gmail/v1/users/me/messages/${item.id}?format=full`,
              { headers: { Authorization: `Bearer ${activeToken}` } }
            );
            if (!msgRes.ok) return null;
            const msg = await msgRes.json();
            const headers: Array<{ name: string; value: string }> = msg.payload?.headers || [];
            const headerVal = (name: string) =>
              headers.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value || '';

            const labelIds: string[] = msg.labelIds || [];
            const bodyText =
              extractPlainTextFromPayload(msg.payload) || msg.snippet || '(No plain text body)';

            return {
              id: msg.id,
              threadId: msg.threadId,
              labelIds,
              snippet: msg.snippet || '',
              subject: headerVal('Subject') || '(No Subject)',
              from: headerVal('From') || 'Unknown sender',
              to: headerVal('To') || '',
              date: headerVal('Date') || '',
              bodyText,
              isUnread: labelIds.includes('UNREAD'),
            } satisfies GmailMessageSummary;
          })
        );

        const valid = detailed.filter((m): m is GmailMessageSummary => m !== null);
        setGmailMessages(valid);
        setSelectedEmail((prev) =>
          prev ? valid.find((v) => v.id === prev.id) || valid[0] || null : valid[0] || null
        );
      } catch (err) {
        setStatusBanner({
          type: 'err',
          text: err instanceof Error ? err.message : 'Unable to fetch Gmail messages.',
        });
      } finally {
        setGmailLoading(false);
      }
    },
    [gmailFilter, gmailQuery, handleUnauthorizedResponse, requireToken]
  );

  const loadGoogleDocs = useCallback(
    async (explicitToken?: string) => {
      const activeToken = explicitToken || (await requireToken());
      if (!activeToken) return;
      setDocsLoading(true);
      setStatusBanner(null);
      try {
        const safeSearch = docsSearch.trim().replace(/'/g, "\\'");
        const qParts = [
          "mimeType='application/vnd.google-apps.document'",
          'trashed=false',
        ];
        if (safeSearch) {
          qParts.push(`name contains '${safeSearch}'`);
        }
        const params = new URLSearchParams({
          q: qParts.join(' and '),
          fields: 'files(id,name,modifiedTime,webViewLink)',
          orderBy: 'modifiedTime desc',
          pageSize: '20',
        });

        const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
          headers: { Authorization: `Bearer ${activeToken}` },
        });
        if (res.status === 401) {
          handleUnauthorizedResponse();
          return;
        }
        if (!res.ok) {
          const errJson = await res.json().catch(() => ({}));
          throw new Error(errJson?.error?.message || `Drive Docs listing failed (${res.status})`);
        }
        const data = (await res.json()) as { files?: GoogleDocFile[] };
        setDocsList(data.files || []);
      } catch (err) {
        setStatusBanner({
          type: 'err',
          text: err instanceof Error ? err.message : 'Unable to list Google Docs.',
        });
      } finally {
        setDocsLoading(false);
      }
    },
    [docsSearch, handleUnauthorizedResponse, requireToken]
  );

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      const res = await googleWorkspaceSignIn();
      if (res) {
        setUser(res.user);
        setToken(res.accessToken);
        setNeedsAuth(false);
        await Promise.all([loadGmailMessages(res.accessToken), loadGoogleDocs(res.accessToken)]);
      }
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google Workspace sign-in did not complete.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await workspaceSignOut();
    setToken(null);
    setUser(null);
    setNeedsAuth(true);
    setGmailMessages([]);
    setSelectedEmail(null);
    setDocsList([]);
    setActiveDoc(null);
    setStatusBanner(null);
  };

  useEffect(() => {
    if (!needsAuth && token) {
      if (subTab === 'gmail') {
        loadGmailMessages(token);
      } else {
        loadGoogleDocs(token);
      }
    }
  }, [needsAuth, token, subTab, gmailFilter, loadGmailMessages, loadGoogleDocs]);

  const executeConfirmation = async () => {
    if (!pendingConfirm) return;
    setConfirmBusy(true);
    try {
      await pendingConfirm.onConfirm();
    } finally {
      setConfirmBusy(false);
      setPendingConfirm(null);
    }
  };

  const buildRawMimeEmail = (to: string, subject: string, body: string) => {
    const cleanTo = sanitizeHeaderValue(to);
    const cleanSubject = sanitizeHeaderValue(subject);
    const mime = [
      `To: ${cleanTo}`,
      `Subject: ${cleanSubject}`,
      'Content-Type: text/plain; charset="UTF-8"',
      'MIME-Version: 1.0',
      '',
      body,
    ].join('\r\n');
    return encodeBase64UrlUtf8(mime);
  };

  const requestSendEmail = (mode: 'send' | 'draft') => {
    const cleanTo = sanitizeHeaderValue(composeTo);
    const cleanSubject = sanitizeHeaderValue(composeSubject);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanTo)) {
      setStatusBanner({ type: 'err', text: 'Enter a valid recipient email address.' });
      return;
    }
    if (!cleanSubject || !composeBody.trim()) {
      setStatusBanner({ type: 'err', text: 'Subject and message body are required.' });
      return;
    }

    setPendingConfirm({
      title: mode === 'send' ? 'Confirm Sending Gmail Message' : 'Confirm Saving Gmail Draft',
      description:
        mode === 'send'
          ? `Send email to "${cleanTo}" with subject "${cleanSubject}" from ${user?.email || 'your Gmail account'}?`
          : `Create a new Gmail draft addressed to "${cleanTo}" with subject "${cleanSubject}"?`,
      confirmLabel: mode === 'send' ? 'Send Email Now' : 'Save Gmail Draft',
      onConfirm: async () => {
        const activeToken = await requireToken();
        if (!activeToken) return;
        const raw = buildRawMimeEmail(cleanTo, cleanSubject, composeBody);
        const endpoint =
          mode === 'send'
            ? 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send'
            : 'https://gmail.googleapis.com/gmail/v1/users/me/drafts';
        const payload = mode === 'send' ? { raw } : { message: { raw } };
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${activeToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const errJson = await res.json().catch(() => ({}));
          setStatusBanner({
            type: 'err',
            text: errJson?.error?.message || `Gmail ${mode} failed (${res.status}).`,
          });
          return;
        }
        setComposeTo('');
        setComposeSubject('');
        setComposeBody('');
        setShowComposer(false);
        setStatusBanner({
          type: 'ok',
          text:
            mode === 'send'
              ? `Email sent to ${cleanTo} via Gmail.`
              : `Draft saved in Gmail for ${cleanTo}.`,
        });
        await loadGmailMessages(activeToken);
      },
    });
  };

  const requestModifyMessage = (
    msg: GmailMessageSummary,
    action: 'markRead' | 'archive' | 'trash'
  ) => {
    const actionLabel =
      action === 'trash'
        ? `Move "${msg.subject}" to Gmail Trash?`
        : action === 'archive'
        ? `Archive "${msg.subject}" (remove from Inbox)?`
        : `Mark "${msg.subject}" as read?`;

    setPendingConfirm({
      title:
        action === 'trash'
          ? 'Confirm Moving Email to Trash'
          : action === 'archive'
          ? 'Confirm Archiving Email'
          : 'Confirm Marking Email Read',
      description: actionLabel,
      confirmLabel:
        action === 'trash' ? 'Move to Trash' : action === 'archive' ? 'Archive Email' : 'Mark Read',
      danger: action === 'trash',
      onConfirm: async () => {
        const activeToken = await requireToken();
        if (!activeToken) return;
        const url =
          action === 'trash'
            ? `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}/trash`
            : `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}/modify`;
        const init: RequestInit =
          action === 'trash'
            ? {
                method: 'POST',
                headers: { Authorization: `Bearer ${activeToken}` },
              }
            : {
                method: 'POST',
                headers: {
                  Authorization: `Bearer ${activeToken}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  removeLabelIds: action === 'archive' ? ['INBOX', 'UNREAD'] : ['UNREAD'],
                }),
              };
        const res = await fetch(url, init);
        if (!res.ok) {
          setStatusBanner({ type: 'err', text: `Gmail action failed (${res.status}).` });
          return;
        }
        setStatusBanner({
          type: 'ok',
          text:
            action === 'trash'
              ? 'Message moved to Gmail Trash.'
              : action === 'archive'
              ? 'Message archived from Inbox.'
              : 'Message marked as read.',
        });
        await loadGmailMessages(activeToken);
      },
    });
  };

  const fileEmailToNewsroomDraft = async (msg: GmailMessageSummary) => {
    const paragraphs = msg.bodyText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean)
      .slice(0, 8);
    const res = await fetch('/api/stories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: msg.subject,
        deck: `Filed from Gmail newsroom intake (${msg.from}). Pending human verification.`,
        category: 'Nigeria',
        format: 'Verified News Report',
        author: 'Vikis Newsroom Intake',
        sourcesCited: [`Gmail Intake Message: ${msg.from} (${msg.date})`],
        body: paragraphs.length > 0 ? paragraphs : [msg.snippet || msg.subject],
      }),
    });
    if (!res.ok) {
      setStatusBanner({ type: 'err', text: 'Could not log email into Newsroom CMS.' });
      return;
    }
    await onRefreshState();
    setStatusBanner({
      type: 'ok',
      text: `Logged "${msg.subject}" into Newsroom CMS (Discovery stage, awaiting human editor verification).`,
    });
  };

  const openGoogleDoc = async (file: GoogleDocFile) => {
    const activeToken = await requireToken();
    if (!activeToken) return;
    setDocsLoading(true);
    setStatusBanner(null);
    try {
      const res = await fetch(`https://docs.googleapis.com/v1/documents/${file.id}`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (res.status === 401) {
        handleUnauthorizedResponse();
        return;
      }
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson?.error?.message || `Failed to load Google Doc (${res.status})`);
      }
      const docJson = await res.json();
      const content = Array.isArray(docJson.body?.content) ? docJson.body.content : [];
      const paragraphs: string[] = [];
      let endIndex = 1;

      for (const el of content) {
        if (typeof el.endIndex === 'number') {
          endIndex = Math.max(endIndex, el.endIndex);
        }
        if (el.paragraph?.elements) {
          const line = el.paragraph.elements
            .map((pe: { textRun?: { content?: string } }) => pe.textRun?.content || '')
            .join('')
            .trim();
          if (line) paragraphs.push(line);
        }
      }

      setActiveDoc({
        documentId: docJson.documentId,
        title: docJson.title || file.name,
        paragraphs,
        endIndex,
        webViewLink: file.webViewLink,
      });
    } catch (err) {
      setStatusBanner({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to read Google Doc.',
      });
    } finally {
      setDocsLoading(false);
    }
  };

  const requestCreateGoogleDoc = (titleInput: string, initialBody: string, label: string) => {
    const cleanTitle = titleInput.trim();
    if (!cleanTitle) {
      setStatusBanner({ type: 'err', text: 'Enter a document title first.' });
      return;
    }

    setPendingConfirm({
      title: 'Confirm Creating Google Doc',
      description: `Create a new Google Doc titled "${cleanTitle}" in your Google Drive (${label})?`,
      confirmLabel: 'Create Google Doc',
      onConfirm: async () => {
        const activeToken = await requireToken();
        if (!activeToken) return;
        const createRes = await fetch('https://docs.googleapis.com/v1/documents', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${activeToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ title: cleanTitle }),
        });
        if (!createRes.ok) {
          const errJson = await createRes.json().catch(() => ({}));
          setStatusBanner({
            type: 'err',
            text: errJson?.error?.message || `Create Doc failed (${createRes.status}).`,
          });
          return;
        }
        const created = await createRes.json();
        if (initialBody.trim()) {
          await fetch(`https://docs.googleapis.com/v1/documents/${created.documentId}:batchUpdate`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${activeToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              requests: [
                {
                  insertText: {
                    location: { index: 1 },
                    text: initialBody.trim() + '\n',
                  },
                },
              ],
            }),
          });
        }
        setNewDocTitle('');
        setNewDocInitialText('');
        setStatusBanner({
          type: 'ok',
          text: `Created Google Doc "${cleanTitle}".`,
        });
        await loadGoogleDocs(activeToken);
        await openGoogleDoc({
          id: created.documentId,
          name: cleanTitle,
          webViewLink: `https://docs.google.com/document/d/${created.documentId}/edit`,
        });
      },
    });
  };

  const requestAppendToDoc = () => {
    if (!activeDoc || !appendText.trim()) return;
    setPendingConfirm({
      title: 'Confirm Updating Google Doc',
      description: `Append ${appendText.trim().length} characters to the end of "${activeDoc.title}"?`,
      confirmLabel: 'Append to Document',
      onConfirm: async () => {
        const activeToken = await requireToken();
        if (!activeToken) return;
        const insertAt = Math.max(1, activeDoc.endIndex - 1);
        const res = await fetch(
          `https://docs.googleapis.com/v1/documents/${activeDoc.documentId}:batchUpdate`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${activeToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              requests: [
                {
                  insertText: {
                    location: { index: insertAt },
                    text: `\n${appendText.trim()}\n`,
                  },
                },
              ],
            }),
          }
        );
        if (!res.ok) {
          const errJson = await res.json().catch(() => ({}));
          setStatusBanner({
            type: 'err',
            text: errJson?.error?.message || `Update Doc failed (${res.status}).`,
          });
          return;
        }
        setAppendText('');
        setStatusBanner({ type: 'ok', text: `Updated Google Doc "${activeDoc.title}".` });
        await openGoogleDoc({
          id: activeDoc.documentId,
          name: activeDoc.title,
          webViewLink: activeDoc.webViewLink,
        });
      },
    });
  };

  const importDocToNewsroomDraft = async () => {
    if (!activeDoc) return;
    const res = await fetch('/api/stories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: activeDoc.title,
        deck:
          activeDoc.paragraphs[0]?.slice(0, 180) ||
          'Draft imported from Google Docs Editorial Studio pending human review.',
        category: 'Nigeria',
        format: 'Editorial Feature',
        author: user?.displayName || 'Vikis Editorial Desk',
        sourcesCited: [`Google Docs Draft ID: ${activeDoc.documentId}`],
        body:
          activeDoc.paragraphs.length > 0
            ? activeDoc.paragraphs
            : ['Imported Google Doc awaiting editorial verification.'],
      }),
    });
    if (!res.ok) {
      setStatusBanner({ type: 'err', text: 'Failed to import Google Doc into Newsroom CMS.' });
      return;
    }
    await onRefreshState();
    setStatusBanner({
      type: 'ok',
      text: `Imported "${activeDoc.title}" into Newsroom CMS (Discovery stage, requires human sign-off).`,
    });
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-neutral-200 pb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#123D2A] font-semibold">
            Google Workspace Integration
          </p>
          <h2 className="text-2xl sm:text-3xl font-editorial font-bold text-neutral-900 mt-1">
            Vikis Gmail Mailroom & Google Docs Editorial Studio
          </h2>
          <p className="text-xs text-neutral-600 mt-1 max-w-2xl">
            Read incoming press releases and commercial enquiries in Gmail, dispatch advertiser responses, and draft or archive reports directly with Google Docs—with mandatory confirmation prompts before any send, edit, or delete action.
          </p>
        </div>

        {!needsAuth && user && (
          <div className="flex items-center gap-3 bg-white border border-neutral-200 rounded-md px-3.5 py-2 text-xs shrink-0">
            <div>
              <p className="font-semibold text-[#123D2A]">{user.displayName || 'Google Connected'}</p>
              <p className="text-[11px] text-neutral-500">{user.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium border border-neutral-300 rounded hover:bg-[#F4F6F4]"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        )}
      </div>

      {needsAuth ? (
        <div className="bg-white border border-neutral-200 rounded-lg p-8 max-w-2xl space-y-5">
          <div className="space-y-2">
            <h3 className="text-xl font-editorial font-bold text-[#123D2A]">
              Connect Your Google Account to Activate Gmail & Google Docs
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Sign in with Google (<span className="font-mono">victorasomugha99@gmail.com</span> or your newsroom account) to read and reply to newsroom emails, file press tips into the CMS, and create or edit story scripts in Google Docs. Access tokens remain strictly in browser memory for your security.
            </p>
          </div>

          <GoogleSignInButton
            onClick={handleLogin}
            disabled={isLoggingIn}
            label={isLoggingIn ? 'Connecting Google Workspace...' : 'Sign in with Google'}
          />

          {authError && (
            <div className="p-3 rounded border border-red-200 bg-red-50 text-xs text-red-800">
              {authError}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {statusBanner && (
            <div
              className={`p-3.5 rounded-md border text-xs flex items-center justify-between gap-3 ${
                statusBanner.type === 'ok'
                  ? 'bg-[#F4F6F4] border-[#123D2A]/30 text-[#123D2A]'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              <div className="flex items-center gap-2">
                {statusBanner.type === 'ok' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                )}
                <span>{statusBanner.text}</span>
              </div>
              <button onClick={() => setStatusBanner(null)} aria-label="Dismiss message">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Workspace Mode Switcher */}
          <div className="flex flex-wrap items-center gap-2 border-b border-neutral-200 pb-3">
            <button
              onClick={() => setSubTab('gmail')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors ${
                subTab === 'gmail'
                  ? 'bg-[#123D2A] text-white'
                  : 'bg-white border border-neutral-200 text-neutral-700 hover:bg-[#F4F6F4]'
              }`}
            >
              <Mail className="w-4 h-4" /> Gmail Newsroom Inbox & Dispatch
            </button>
            <button
              onClick={() => setSubTab('docs')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors ${
                subTab === 'docs'
                  ? 'bg-[#123D2A] text-white'
                  : 'bg-white border border-neutral-200 text-neutral-700 hover:bg-[#F4F6F4]'
              }`}
            >
              <FileText className="w-4 h-4" /> Google Docs Editorial Studio
            </button>
            <button
              onClick={() => setSubTab('newsletter')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors ${
                subTab === 'newsletter'
                  ? 'bg-[#123D2A] text-white'
                  : 'bg-white border border-neutral-200 text-neutral-700 hover:bg-[#F4F6F4]'
              }`}
            >
              <Newspaper className="w-4 h-4" /> Morning Briefing Newsletter ({subscribers.length})
            </button>
          </div>

          {subTab === 'gmail' && (
            <div className="space-y-6">
              {/* Gmail Toolbar */}
              <div className="bg-white border border-neutral-200 rounded-lg p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['INBOX', 'UNREAD', 'SENT', 'DRAFT'] as const).map((lbl) => (
                    <button
                      key={lbl}
                      onClick={() => setGmailFilter(lbl)}
                      className={`px-3 py-1.5 text-xs font-medium rounded ${
                        gmailFilter === lbl
                          ? 'bg-[#123D2A] text-white'
                          : 'bg-[#F4F6F4] text-neutral-700 hover:bg-neutral-200'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={gmailQuery}
                      onChange={(e) => setGmailQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && loadGmailMessages()}
                      placeholder="Search Gmail (e.g. press, ad)..."
                      className="pl-8 pr-3 py-1.5 text-xs border border-neutral-300 rounded-md w-56"
                    />
                  </div>
                  <button
                    onClick={() => loadGmailMessages()}
                    disabled={gmailLoading}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-neutral-300 rounded-md hover:bg-[#F4F6F4]"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${gmailLoading ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                  <button
                    onClick={() => setShowComposer((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#D4AF37] text-[#0B291D] rounded-md hover:bg-[#c49f2f]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {showComposer ? 'Close Composer' : 'Compose Email'}
                  </button>
                </div>
              </div>

              {/* Gmail Composer */}
              {showComposer && (
                <div className="bg-white border border-[#123D2A]/30 rounded-lg p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-base font-editorial font-bold text-[#123D2A]">
                      Compose Official Vikis Email
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {EMAIL_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setComposeSubject(preset.subject);
                            setComposeBody(preset.body);
                          }}
                          className="px-2.5 py-1 text-[11px] font-medium bg-[#F4F6F4] text-[#123D2A] border border-neutral-200 rounded hover:bg-neutral-200"
                        >
                          Use {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="email"
                      value={composeTo}
                      onChange={(e) => setComposeTo(e.target.value)}
                      placeholder="Recipient Email (e.g. editor@partner.com)"
                      className="px-3 py-2 text-xs border border-neutral-300 rounded-md"
                    />
                    <input
                      type="text"
                      value={composeSubject}
                      onChange={(e) => setComposeSubject(e.target.value)}
                      placeholder="Email Subject"
                      className="px-3 py-2 text-xs border border-neutral-300 rounded-md"
                    />
                  </div>
                  <textarea
                    rows={6}
                    value={composeBody}
                    onChange={(e) => setComposeBody(e.target.value)}
                    placeholder="Write your email body..."
                    className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md"
                  />
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => requestSendEmail('send')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#123D2A] text-white rounded-md hover:bg-[#0B291D]"
                    >
                      <Send className="w-3.5 h-3.5" /> Send via Gmail
                    </button>
                    <button
                      type="button"
                      onClick={() => requestSendEmail('draft')}
                      className="px-4 py-2 text-xs font-medium border border-neutral-300 rounded-md hover:bg-[#F4F6F4]"
                    >
                      Save as Gmail Draft
                    </button>
                  </div>
                </div>
              )}

              {/* Message List + Reader Split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 bg-white border border-neutral-200 rounded-lg divide-y divide-neutral-200 max-h-[540px] overflow-y-auto">
                  {gmailMessages.length === 0 ? (
                    <div className="p-8 text-center text-xs text-neutral-500 space-y-2">
                      <Inbox className="w-6 h-6 mx-auto text-neutral-400" />
                      <p>{gmailLoading ? 'Loading Gmail messages...' : 'No Gmail messages found for this filter.'}</p>
                    </div>
                  ) : (
                    gmailMessages.map((msg) => (
                      <button
                        key={msg.id}
                        onClick={() => setSelectedEmail(msg)}
                        className={`w-full text-left p-4 space-y-1 transition-colors ${
                          selectedEmail?.id === msg.id ? 'bg-[#F4F6F4]' : 'hover:bg-neutral-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500">
                          <span className="truncate font-medium text-neutral-800">{msg.from}</span>
                          {msg.isUnread && (
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#123D2A] shrink-0">
                              Unread
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-semibold text-neutral-900 truncate">{msg.subject}</p>
                        <p className="text-[11px] text-neutral-600 line-clamp-2">{msg.snippet}</p>
                      </button>
                    ))
                  )}
                </div>

                <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-lg p-6">
                  {selectedEmail ? (
                    <div className="space-y-4">
                      <div className="border-b border-neutral-200 pb-4 space-y-2">
                        <h3 className="text-lg font-editorial font-bold text-neutral-900">
                          {selectedEmail.subject}
                        </h3>
                        <div className="text-xs text-neutral-600 space-y-0.5">
                          <p><strong>From:</strong> {selectedEmail.from}</p>
                          {selectedEmail.to && <p><strong>To:</strong> {selectedEmail.to}</p>}
                          {selectedEmail.date && <p><strong>Date:</strong> {selectedEmail.date}</p>}
                        </div>

                        <div className="flex flex-wrap gap-2 pt-2">
                          <button
                            onClick={() => {
                              const emailMatch = selectedEmail.from.match(/<([^>]+)>/)?.[1] || selectedEmail.from;
                              setComposeTo(emailMatch.trim());
                              setComposeSubject(
                                selectedEmail.subject.startsWith('Re:')
                                  ? selectedEmail.subject
                                  : `Re: ${selectedEmail.subject}`
                              );
                              setComposeBody(`\n\n--- Original Message ---\n${selectedEmail.bodyText.slice(0, 500)}`);
                              setShowComposer(true);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#123D2A] text-white rounded hover:bg-[#0B291D]"
                          >
                            <Send className="w-3 h-3" /> Reply
                          </button>
                          <button
                            onClick={() => fileEmailToNewsroomDraft(selectedEmail)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[#123D2A] text-[#123D2A] rounded hover:bg-[#F4F6F4]"
                          >
                            <Download className="w-3 h-3" /> File as Newsroom Draft
                          </button>
                          {selectedEmail.isUnread && (
                            <button
                              onClick={() => requestModifyMessage(selectedEmail, 'markRead')}
                              className="px-3 py-1.5 text-xs font-medium border border-neutral-300 rounded hover:bg-[#F4F6F4]"
                            >
                              Mark Read
                            </button>
                          )}
                          <button
                            onClick={() => requestModifyMessage(selectedEmail, 'archive')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-neutral-300 rounded hover:bg-[#F4F6F4]"
                          >
                            <Archive className="w-3 h-3" /> Archive
                          </button>
                          <button
                            onClick={() => requestModifyMessage(selectedEmail, 'trash')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-red-200 text-red-700 rounded hover:bg-red-50"
                          >
                            <Trash2 className="w-3 h-3" /> Trash
                          </button>
                        </div>
                      </div>

                      <pre className="whitespace-pre-wrap font-sans text-xs text-neutral-800 leading-relaxed max-h-[380px] overflow-y-auto">
                        {selectedEmail.bodyText}
                      </pre>
                    </div>
                  ) : (
                    <div className="py-16 text-center text-xs text-neutral-500">
                      Select an email on the left to read or file it into your Vikis Newsroom workflow.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {subTab === 'docs' && (
            <div className="space-y-6">
              {/* Create or Export Google Doc Bar */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-3">
                  <h3 className="text-base font-editorial font-bold text-[#123D2A]">
                    Create New Google Doc Story Script
                  </h3>
                  <input
                    type="text"
                    value={newDocTitle}
                    onChange={(e) => setNewDocTitle(e.target.value)}
                    placeholder="Document Title (e.g. Vikis Investigation: Abia Power Grid)"
                    className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md"
                  />
                  <textarea
                    rows={3}
                    value={newDocInitialText}
                    onChange={(e) => setNewDocInitialText(e.target.value)}
                    placeholder="Initial reporter notes, interview questions, or Vikis TV script outline..."
                    className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      requestCreateGoogleDoc(newDocTitle, newDocInitialText, 'new editorial doc')
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#123D2A] text-white rounded-md hover:bg-[#0B291D]"
                  >
                    <Plus className="w-3.5 h-3.5" /> Create Google Doc
                  </button>
                </div>

                <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-3">
                  <h3 className="text-base font-editorial font-bold text-[#123D2A]">
                    Export Vikis Newsroom Story to Google Docs
                  </h3>
                  <p className="text-xs text-neutral-600">
                    Archive or collaborate on any story from your Vikis CMS inside Google Docs.
                  </p>
                  <select
                    value={exportStoryId}
                    onChange={(e) => setExportStoryId(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md bg-white"
                  >
                    {stories.map((s) => (
                      <option key={s.id} value={s.id}>
                        [{s.category}] {s.title}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      const story = stories.find((s) => s.id === exportStoryId);
                      if (!story) return;
                      const fullText = [
                        `VIKIS MEDIA HOUSE — ${story.category.toUpperCase()} | ${story.format}`,
                        `Author: ${story.author} (${story.authorRole})`,
                        `Status: ${story.workflowStage} · Verified by: ${story.verifiedBy || 'Pending'}`,
                        '',
                        story.deck,
                        '',
                        ...story.body,
                        '',
                        'Sources Cited:',
                        ...story.sourcesCited.map((src) => `- ${src}`),
                      ].join('\n');
                      requestCreateGoogleDoc(`Vikis Story — ${story.title}`, fullText, 'story export');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0B291D] rounded-md hover:bg-[#c49f2f]"
                  >
                    <Upload className="w-3.5 h-3.5" /> Export Story to Google Docs
                  </button>
                </div>
              </div>

              {/* Docs Browser + Reader/Updater */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 bg-white border border-neutral-200 rounded-lg p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="search"
                      value={docsSearch}
                      onChange={(e) => setDocsSearch(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && loadGoogleDocs()}
                      placeholder="Filter Google Docs..."
                      className="flex-1 px-3 py-1.5 text-xs border border-neutral-300 rounded-md"
                    />
                    <button
                      onClick={() => loadGoogleDocs()}
                      disabled={docsLoading}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-neutral-300 rounded-md hover:bg-[#F4F6F4]"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${docsLoading ? 'animate-spin' : ''}`} />
                      Sync
                    </button>
                  </div>

                  <div className="divide-y divide-neutral-200 max-h-[440px] overflow-y-auto">
                    {docsList.length === 0 ? (
                      <p className="py-8 text-center text-xs text-neutral-500">
                        {docsLoading ? 'Loading Google Docs...' : 'No Google Docs matched.'}
                      </p>
                    ) : (
                      docsList.map((file) => (
                        <button
                          key={file.id}
                          onClick={() => openGoogleDoc(file)}
                          className={`w-full text-left py-3 px-2 rounded transition-colors flex items-center justify-between gap-2 ${
                            activeDoc?.documentId === file.id
                              ? 'bg-[#F4F6F4] text-[#123D2A]'
                              : 'hover:bg-neutral-50'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold truncate">{file.name}</p>
                            {file.modifiedTime && (
                              <p className="text-[11px] text-neutral-500">
                                Updated {file.modifiedTime.slice(0, 10)}
                              </p>
                            )}
                          </div>
                          <FileText className="w-4 h-4 text-[#123D2A] shrink-0" />
                        </button>
                      ))
                    )}
                  </div>
                </div>

                <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-lg p-6 space-y-4">
                  {activeDoc ? (
                    <>
                      <div className="border-b border-neutral-200 pb-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-editorial font-bold text-neutral-900">
                            {activeDoc.title}
                          </h3>
                          <p className="text-[11px] text-neutral-500 font-mono">
                            Doc ID: {activeDoc.documentId}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={importDocToNewsroomDraft}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#123D2A] text-white rounded hover:bg-[#0B291D]"
                          >
                            <Download className="w-3.5 h-3.5" /> Import to Newsroom Queue
                          </button>
                          {safeHttpsUrl(activeDoc.webViewLink) && (
                            <a
                              href={safeHttpsUrl(activeDoc.webViewLink)!}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-neutral-300 rounded hover:bg-[#F4F6F4]"
                            >
                              Open in Docs <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="space-y-3 max-h-[280px] overflow-y-auto text-xs text-neutral-800 leading-relaxed bg-[#F4F6F4] p-4 rounded border border-neutral-200">
                        {activeDoc.paragraphs.length > 0 ? (
                          activeDoc.paragraphs.map((p, idx) => <p key={idx}>{p}</p>)
                        ) : (
                          <p className="italic text-neutral-500">This document has no text paragraphs yet.</p>
                        )}
                      </div>

                      <div className="pt-2 space-y-2 border-t border-neutral-200">
                        <label className="block text-xs font-semibold text-neutral-800">
                          Append Verified Paragraph / Editor Note to Document
                        </label>
                        <textarea
                          rows={2}
                          value={appendText}
                          onChange={(e) => setAppendText(e.target.value)}
                          placeholder="Add an update, fact-check note, or broadcast line..."
                          className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md"
                        />
                        <button
                          type="button"
                          disabled={!appendText.trim()}
                          onClick={requestAppendToDoc}
                          className="px-4 py-2 text-xs font-semibold bg-[#123D2A] text-white rounded-md hover:bg-[#0B291D] disabled:opacity-50"
                        >
                          Append Text to Google Doc
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="py-16 text-center text-xs text-neutral-500">
                      Select any Google Doc on the left to read, append notes, or import it into Vikis Newsroom CMS.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {subTab === 'newsletter' && (
            <div className="bg-white border border-neutral-200 rounded-lg p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-4">
                <div>
                  <h3 className="text-lg font-editorial font-bold text-[#123D2A]">
                    Vikis Morning Briefing Dispatcher (via Connected Gmail)
                  </h3>
                  <p className="text-xs text-neutral-600">
                    Compiles only human-verified published stories and sends securely via Gmail Bcc to newsletter subscribers.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={generateBriefingFromVerified}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-neutral-300 rounded hover:bg-[#F4F6F4]"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Refresh from Top 5 Verified Stories
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-neutral-800 mb-1">
                    Briefing Subject Line
                  </label>
                  <input
                    type="text"
                    value={briefingSubject}
                    onChange={(e) => setBriefingSubject(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-neutral-800 mb-1">
                    Additional / Test Recipient Email
                  </label>
                  <input
                    type="email"
                    value={extraRecipient}
                    onChange={(e) => setExtraRecipient(e.target.value)}
                    placeholder="victorasomugha99@gmail.com"
                    className="w-full px-3 py-2 border border-neutral-300 rounded-md"
                  />
                </div>
              </div>

              <div className="p-3 bg-[#F4F6F4] border border-neutral-200 rounded text-xs text-neutral-700">
                <strong>Registered Newsletter Subscribers ({subscribers.length}):</strong>{' '}
                {subscribers.length > 0
                  ? subscribers.map((s) => s.email).join(', ')
                  : 'No public signups logged yet — dispatch will send to your Additional / Test Recipient.'}
              </div>

              <textarea
                rows={12}
                value={briefingBody}
                onChange={(e) => setBriefingBody(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs font-mono border border-neutral-300 rounded-md leading-relaxed"
              />

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const cleanSubject = sanitizeHeaderValue(briefingSubject);
                    const allEmails = Array.from(
                      new Set([
                        ...subscribers.map((s) => sanitizeHeaderValue(s.email)),
                        ...(extraRecipient.trim() ? [sanitizeHeaderValue(extraRecipient)] : []),
                      ])
                    ).filter((em) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em));

                    if (allEmails.length === 0 || !cleanSubject || !briefingBody.trim()) {
                      setStatusBanner({
                        type: 'err',
                        text: 'At least one valid recipient, subject, and briefing body are required.',
                      });
                      return;
                    }

                    const primaryTo = sanitizeHeaderValue(user?.email || allEmails[0]);
                    setPendingConfirm({
                      title: 'Confirm Sending Vikis Morning Briefing',
                      description: `Send "${cleanSubject}" via Gmail (${allEmails.length} recipient${
                        allEmails.length > 1 ? 's' : ''
                      } via Bcc: ${allEmails.join(', ')})?`,
                      confirmLabel: 'Dispatch Briefing Now',
                      onConfirm: async () => {
                        const activeToken = await requireToken();
                        if (!activeToken) return;
                        const mime = [
                          `To: ${primaryTo}`,
                          `Bcc: ${allEmails.join(', ')}`,
                          `Subject: ${cleanSubject}`,
                          'Content-Type: text/plain; charset="UTF-8"',
                          'MIME-Version: 1.0',
                          '',
                          briefingBody,
                        ].join('\r\n');
                        const raw = encodeBase64UrlUtf8(mime);
                        const res = await fetch(
                          'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
                          {
                            method: 'POST',
                            headers: {
                              Authorization: `Bearer ${activeToken}`,
                              'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({ raw }),
                          }
                        );
                        if (!res.ok) {
                          const errJson = await res.json().catch(() => ({}));
                          setStatusBanner({
                            type: 'err',
                            text: errJson?.error?.message || `Briefing dispatch failed (${res.status}).`,
                          });
                          return;
                        }
                        setStatusBanner({
                          type: 'ok',
                          text: `Vikis Morning Briefing dispatched to ${allEmails.length} recipient(s) via Gmail.`,
                        });
                      },
                    });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#123D2A] text-white rounded-md hover:bg-[#0B291D]"
                >
                  <Send className="w-3.5 h-3.5" /> Send Morning Briefing via Gmail
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mandatory Explicit Confirmation Modal for Mutating / Destructive Workspace Actions */}
      {pendingConfirm && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-lg max-w-md w-full border border-neutral-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-start gap-3">
              <AlertTriangle
                className={`w-5 h-5 shrink-0 mt-0.5 ${
                  pendingConfirm.danger ? 'text-red-600' : 'text-[#123D2A]'
                }`}
              />
              <div>
                <h3 className="text-base font-editorial font-bold text-neutral-900">
                  {pendingConfirm.title}
                </h3>
                <p className="text-xs text-neutral-700 mt-1 leading-relaxed">
                  {pendingConfirm.description}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-neutral-200">
              <button
                type="button"
                disabled={confirmBusy}
                onClick={() => setPendingConfirm(null)}
                className="px-4 py-2 text-xs font-medium border border-neutral-300 rounded-md hover:bg-neutral-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={confirmBusy}
                onClick={executeConfirmation}
                className={`px-4 py-2 text-xs font-semibold text-white rounded-md disabled:opacity-50 ${
                  pendingConfirm.danger
                    ? 'bg-red-700 hover:bg-red-800'
                    : 'bg-[#123D2A] hover:bg-[#0B291D]'
                }`}
              >
                {confirmBusy ? 'Processing...' : pendingConfirm.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
