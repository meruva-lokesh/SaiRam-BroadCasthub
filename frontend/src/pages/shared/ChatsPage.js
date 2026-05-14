import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  AppBar,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  List,
  ListItemButton,
  ListItemText,
  MenuItem,
  Select,
  Stack,
  TextField,
  Toolbar,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import ChatIcon from '@mui/icons-material/Chat';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SendIcon from '@mui/icons-material/Send';
import ReplyIcon from '@mui/icons-material/Reply';
import DeleteIcon from '@mui/icons-material/Delete';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import DownloadIcon from '@mui/icons-material/Download';
import GroupsIcon from '@mui/icons-material/Groups';
import AlternateEmailIcon from '@mui/icons-material/AlternateEmail';
import AddIcon from '@mui/icons-material/Add';
import { format } from 'date-fns';
import { toast } from 'react-toastify';
import { useAuthStore } from '../../store';
import { connectUserSocket } from '../../services/socket';
import { groupService, messageService } from '../../services/api';
import NotificationMenu from '../../components/NotificationMenu';

const ChatsPage = ({ adminMode = false }) => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { user, logout } = useAuthStore();
  const { groupId: routeGroupId } = useParams();
  const [groups, setGroups] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [loadingGroups, setLoadingGroups] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [composer, setComposer] = useState('');
  const [composerMode, setComposerMode] = useState('group');
  const [privateRecipientId, setPrivateRecipientId] = useState('');
  const [replyTarget, setReplyTarget] = useState(null);
  const [sending, setSending] = useState(false);
  const [mobileView, setMobileView] = useState('list');
  const [attachedFile, setAttachedFile] = useState(null);
  const fileInputRef = React.useRef(null);

  const selectedGroup = useMemo(
    () => groups.find((group) => group._id === selectedGroupId) || null,
    [groups, selectedGroupId]
  );

  const availablePrivateRecipients = useMemo(() => {
    if (!selectedGroup?.members) {
      return [];
    }

    return selectedGroup.members.filter((member) => member._id !== user?._id);
  }, [selectedGroup, user?._id]);

  const fetchGroups = useCallback(async (preserveSelection = true) => {
    try {
      setLoadingGroups(true);
      const response = await groupService.getGroups();
      const nextGroups = response.data.groups || [];
      setGroups(nextGroups);

      if (nextGroups.length === 0) {
        setSelectedGroupId('');
        return;
      }

      if (routeGroupId && nextGroups.some((group) => group._id === routeGroupId)) {
        setSelectedGroupId(routeGroupId);
        return;
      }

      const selectionStillExists = preserveSelection && nextGroups.some((group) => group._id === selectedGroupId);
      if (!selectionStillExists) {
        setSelectedGroupId(nextGroups[0]._id);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load chats');
    } finally {
      setLoadingGroups(false);
    }
  }, [routeGroupId, selectedGroupId]);

  const markVisibleMessagesAsRead = useCallback(async (threadMessages) => {
    const unreadIds = threadMessages
      .filter((message) =>
        message.recipients?.some((recipient) => {
          const recipientId = recipient.recipient_id?._id || recipient.recipient_id;
          return recipientId === user?._id && recipient.status !== 'read';
        })
      )
      .map((message) => message._id);

    if (unreadIds.length === 0) {
      return;
    }

    try {
      await Promise.all(unreadIds.map((messageId) => messageService.markAsRead(messageId)));
      setMessages((current) =>
        current.map((message) =>
          unreadIds.includes(message._id)
            ? {
                ...message,
                recipients: message.recipients.map((recipient) => {
                  const recipientId = recipient.recipient_id?._id || recipient.recipient_id;
                  return recipientId === user?._id ? { ...recipient, status: 'read' } : recipient;
                }),
              }
            : message
        )
      );
    } catch (error) {
      console.error('Failed to mark messages as read', error);
    }
  }, [user?._id]);

  const fetchMessages = useCallback(async (groupId) => {
    if (!groupId) {
      setMessages([]);
      return;
    }

    try {
      setLoadingMessages(true);
      const response = await messageService.getGroupMessages(groupId, { limit: 200, offset: 0 });
      const threadMessages = response.data.messages || [];
      setMessages(threadMessages);
      markVisibleMessagesAsRead(threadMessages);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load chat messages');
    } finally {
      setLoadingMessages(false);
    }
  }, [markVisibleMessagesAsRead]);

  useEffect(() => {
    fetchGroups(false);
  }, [fetchGroups]);

  useEffect(() => {
    if (selectedGroupId) {
      fetchMessages(selectedGroupId);
      if (isMobile) {
        setMobileView('thread');
      }
    }
  }, [fetchMessages, isMobile, selectedGroupId]);

  useEffect(() => {
    if (!user?._id) {
      return undefined;
    }

    const socket = connectUserSocket(user._id);

    const handleNewMessage = (payload) => {
      const newMessage = payload.message;
      fetchGroups();

      if (newMessage.group_id?._id === selectedGroupId || newMessage.group_id === selectedGroupId) {
        setMessages((current) => {
          const nextMessages = [...current.filter((message) => message._id !== newMessage._id), newMessage]
            .sort((first, second) => new Date(first.createdAt) - new Date(second.createdAt));
          return nextMessages;
        });

        if ((newMessage.sender_id?._id || newMessage.sender_id) !== user._id) {
          messageService.markAsRead(newMessage._id).catch(() => {});
        }
      }

      toast.info(payload.notification?.title || 'New message received');
    };

    const handleGroupUpdated = (payload) => {
      fetchGroups();
      toast.info(payload.notification?.title || 'Your chats were updated');
    };

    // Handle real-time message deletion
    const handleMessageDeleted = ({ messageId }) => {
      setMessages((current) => current.filter((m) => m._id !== messageId));
    };

    socket.on('new-message', handleNewMessage);
    socket.on('group-updated', handleGroupUpdated);
    socket.on('message-deleted', handleMessageDeleted);

    return () => {
      socket.off('new-message', handleNewMessage);
      socket.off('group-updated', handleGroupUpdated);
      socket.off('message-deleted', handleMessageDeleted);
    };
  }, [fetchGroups, selectedGroupId, user?._id]);

  const handleSelectGroup = (groupId) => {
    navigate(adminMode ? `/admin/chats/${groupId}` : `/chats/${groupId}`);
    setSelectedGroupId(groupId);
  };

  const handleBack = () => {
    if (routeGroupId) {
      navigate(adminMode ? '/admin/chats' : '/chats');
      return;
    }

    navigate(adminMode ? '/admin/dashboard' : '/dashboard');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSendMessage = async () => {
    const trimmedComposer = composer.trim();
    if (!trimmedComposer && !attachedFile) {
      return;
    }
    if (!selectedGroupId) return;

    try {
      setSending(true);

      let visibility = 'group';
      let recipientId = null;

      if (adminMode && composerMode === 'private') {
        if (!privateRecipientId) {
          toast.error('Choose a member to mention privately');
          return;
        }
        visibility = 'private';
        recipientId = privateRecipientId;
      } else if (!adminMode && replyTarget?.visibility === 'private') {
        visibility = 'private';
      }

      let response;
      if (attachedFile) {
        // Send as multipart/form-data with optional text
        const formData = new FormData();
        if (trimmedComposer) formData.append('content', trimmedComposer);
        formData.append('file', attachedFile);
        formData.append('visibility', visibility);
        if (recipientId) formData.append('recipient_id', recipientId);
        if (replyTarget?._id) formData.append('parent_message_id', replyTarget._id);
        response = await messageService.sendGroupMessageWithFile(selectedGroupId, formData);
      } else {
        let nextContent = trimmedComposer;
        if (adminMode && composerMode === 'private') {
          const member = availablePrivateRecipients.find((m) => m._id === privateRecipientId);
          const prefix = member ? `@${member.first_name} ` : '';
          if (prefix && !nextContent.startsWith(prefix)) nextContent = `${prefix}${nextContent}`;
        }
        response = await messageService.sendGroupMessage(selectedGroupId, {
          content: nextContent,
          visibility,
          recipient_id: recipientId,
          parent_message_id: replyTarget?._id || null,
        });
      }

      const newMessage = response.data.data;
      setMessages((current) =>
        [...current, newMessage].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
      );
      setComposer('');
      setAttachedFile(null);
      setReplyTarget(null);
      if (adminMode && composerMode === 'private') setPrivateRecipientId('');
      fetchGroups();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!window.confirm('Delete this message?')) return;
    try {
      await messageService.deleteMessage(messageId);
      setMessages((current) => current.filter((m) => m._id !== messageId));
      toast.success('Message deleted');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete message');
    }
  };

  const formatPreview = (message) => {
    if (!message) {
      return 'No messages yet';
    }

    if (message.visibility === 'private') {
      return `Private: ${message.content}`;
    }

    return message.content;
  };

  const getLatestVisibleMessage = (groupId) => {
    const groupMessages = messages.filter((message) => (message.group_id?._id || message.group_id) === groupId);
    return groupMessages[groupMessages.length - 1] || null;
  };

  const resolveSender = (message) => message.sender_id || message.admin_id;

  const renderSidebar = () => (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 0 }}>
        <Box sx={{ px: 2, py: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            {adminMode ? 'Your Groups' : 'Your Chats'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {adminMode ? 'Shared chats and private @mentions' : 'Public group chat and private mentions from admin'}
          </Typography>
        </Box>

        {loadingGroups ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        ) : groups.length === 0 ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <GroupsIcon sx={{ fontSize: 44, color: theme.palette.text.secondary, mb: 2 }} />
            <Typography variant="body1" sx={{ mb: 2 }}>
              No groups available yet.
            </Typography>
            {adminMode && (
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/admin/groups/create')}>
                Create Group
              </Button>
            )}
          </Box>
        ) : (
          <List sx={{ p: 0 }}>
            {groups.map((group) => {
              const latestMessage = getLatestVisibleMessage(group._id);

              return (
                <ListItemButton
                  key={group._id}
                  selected={group._id === selectedGroupId}
                  onClick={() => handleSelectGroup(group._id)}
                  sx={{
                    alignItems: 'flex-start',
                    px: 2,
                    py: 1.5,
                    borderBottom: `1px solid ${theme.palette.divider}`,
                  }}
                >
                  <Avatar sx={{ mr: 2, bgcolor: theme.palette.primary.main, color: theme.palette.primary.contrastText }}>
                    {group.name?.charAt(0)?.toUpperCase()}
                  </Avatar>
                  <ListItemText
                    primary={
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                        {group.name}
                      </Typography>
                    }
                    secondary={
                      <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                          {group.members?.length || 0} members
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {formatPreview(latestMessage)}
                        </Typography>
                      </Box>
                    }
                  />
                </ListItemButton>
              );
            })}
          </List>
        )}
      </CardContent>
    </Card>
  );

  const renderMessageBubble = (message) => {
    const sender = resolveSender(message);
    const senderId = sender?._id || sender;
    const isOwnMessage = senderId === user?._id;
    const privateRecipient = message.recipients?.[0]?.recipient_id;
    const canDelete = adminMode || isOwnMessage;
    const API_BASE = process.env.REACT_APP_API_URL?.replace('/api/v1', '') || 'http://localhost:5000';

    return (
      <Box
        key={message._id}
        sx={{
          display: 'flex',
          justifyContent: isOwnMessage ? 'flex-end' : 'flex-start',
          mb: 1.5,
        }}
      >
        <Box
          sx={{
            maxWidth: { xs: '88%', md: '70%' },
            px: 2,
            py: 1.5,
            borderRadius: 2,
            backgroundColor: isOwnMessage ? theme.palette.primary.main : theme.palette.background.paper,
            color: isOwnMessage ? theme.palette.primary.contrastText : theme.palette.text.primary,
            border: isOwnMessage ? 'none' : `1px solid ${theme.palette.divider}`,
            boxShadow: theme.shadows[1],
          }}
        >
          {/* Header: sender + time + badges */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1.5, alignItems: 'flex-start', mb: 0.75, flexDirection: { xs: 'column', sm: 'row' } }}>
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 700, display: 'block' }}>
                {sender ? `${sender.first_name} ${sender.last_name}` : 'Unknown sender'}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.75 }}>
                {message.sent_at ? format(new Date(message.sent_at), 'PPP p') : 'Just now'}
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} flexWrap="wrap">
              {message.visibility === 'private' && (
                <Chip
                  size="small"
                  icon={<AlternateEmailIcon />}
                  label={
                    adminMode
                      ? `Private to ${privateRecipient?.first_name || 'member'}`
                      : 'Private mention'
                  }
                  variant={isOwnMessage ? 'filled' : 'outlined'}
                />
              )}
            </Stack>
          </Box>

          {/* Reply context */}
          {message.parent_message_id && (
            <Box
              sx={{
                mb: 1,
                px: 1.25,
                py: 1,
                borderLeft: `3px solid ${isOwnMessage ? theme.palette.primary.contrastText : theme.palette.text.primary}`,
                backgroundColor: isOwnMessage ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.04)',
                borderRadius: 1,
              }}
            >
              <Typography variant="caption" sx={{ display: 'block', fontWeight: 700 }}>
                Replying to earlier message
              </Typography>
              <Typography variant="caption" sx={{ display: 'block', opacity: 0.8 }}>
                {message.parent_message_id.content}
              </Typography>
            </Box>
          )}

          {/* Text content */}
          {message.content && (
            <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', mb: 1 }}>
              {message.content}
            </Typography>
          )}

          {/* File attachment */}
          {message.file_url && (
            <Box
              sx={{
                mt: 1,
                mb: 1,
                p: 1.25,
                borderRadius: 1,
                bgcolor: isOwnMessage ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.05)',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <AttachFileIcon fontSize="small" sx={{ opacity: 0.7 }} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {message.file_name || 'Attachment'}
                </Typography>
                {message.file_size && (
                  <Typography variant="caption" sx={{ opacity: 0.7 }}>
                    {(message.file_size / 1024).toFixed(1)} KB
                  </Typography>
                )}
              </Box>
              <IconButton
                size="small"
                component="a"
                href={`${API_BASE}${message.file_url}`}
                target="_blank"
                rel="noopener noreferrer"
                download={message.file_name}
                sx={{ color: isOwnMessage ? 'inherit' : 'primary.main' }}
              >
                <DownloadIcon fontSize="small" />
              </IconButton>
            </Box>
          )}

          {/* Footer: visibility + reply + delete */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography variant="caption" sx={{ opacity: 0.75 }}>
              {message.visibility === 'group' ? 'Visible to the group' : 'Private'}
            </Typography>
            <Stack direction="row" spacing={0.5}>
              <Button
                size="small"
                color={isOwnMessage ? 'secondary' : 'primary'}
                startIcon={<ReplyIcon />}
                onClick={() => setReplyTarget(message)}
              >
                Reply
              </Button>
              {canDelete && (
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => handleDeleteMessage(message._id)}
                  title="Delete message"
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              )}
            </Stack>
          </Box>
        </Box>
      </Box>
    );
  };

  const renderThread = () => (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {!selectedGroup ? (
        <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexGrow: 1 }}>
          <Box sx={{ textAlign: 'center' }}>
            <ChatIcon sx={{ fontSize: 48, color: theme.palette.text.secondary, mb: 2 }} />
            <Typography variant="h6" sx={{ mb: 1 }}>
              Select a chat to begin
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {adminMode ? 'Choose a group and start the conversation.' : 'Open a group to read and reply.'}
            </Typography>
          </Box>
        </CardContent>
      ) : (
        <>
          <Box sx={{ px: { xs: 2, sm: 3 }, py: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                {isMobile && (
                  <IconButton onClick={() => setMobileView('list')}>
                    <ArrowBackIcon />
                  </IconButton>
                )}
                <Avatar sx={{ bgcolor: theme.palette.primary.main, color: theme.palette.primary.contrastText }}>
                  {selectedGroup.name?.charAt(0)?.toUpperCase()}
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {selectedGroup.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {selectedGroup.members?.length || 0} members
                  </Typography>
                </Box>
              </Box>

              {adminMode && (
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ width: { xs: '100%', md: 'auto' } }}>
                  <Button
                    variant="outlined"
                    onClick={() => navigate(`/admin/groups/${selectedGroupId}/manage`)}
                    sx={{ width: { xs: '100%', sm: 'auto' } }}
                  >
                    Manage Group
                  </Button>
                  <Button
                    variant={composerMode === 'group' ? 'contained' : 'outlined'}
                    onClick={() => {
                      setComposerMode('group');
                      setPrivateRecipientId('');
                    }}
                    sx={{ width: { xs: '100%', sm: 'auto' } }}
                  >
                    Group message
                  </Button>
                  <Button
                    variant={composerMode === 'private' ? 'contained' : 'outlined'}
                    startIcon={<AlternateEmailIcon />}
                    onClick={() => setComposerMode('private')}
                    sx={{ width: { xs: '100%', sm: 'auto' } }}
                  >
                    Private @mention
                  </Button>
                </Stack>
              )}
            </Box>
          </Box>

          <Box sx={{ flexGrow: 1, p: { xs: 2, sm: 3 }, overflowY: 'auto', minHeight: { xs: 320, md: 520 } }}>
            {loadingMessages ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress />
              </Box>
            ) : messages.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <Typography variant="h6" sx={{ mb: 1 }}>
                  No messages yet
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Start the conversation in this group.
                </Typography>
              </Box>
            ) : (
              messages.map(renderMessageBubble)
            )}
          </Box>

          <Divider />

          <Box sx={{ p: { xs: 2, sm: 3 } }}>
            {replyTarget && (
              <Alert
                severity={replyTarget.visibility === 'private' ? 'warning' : 'info'}
                sx={{ mb: 2 }}
                action={
                  <Button color="inherit" size="small" onClick={() => setReplyTarget(null)}>
                    Clear
                  </Button>
                }
              >
                Replying to {resolveSender(replyTarget)?.first_name || 'message sender'}
                {replyTarget.visibility === 'private' && ' in a private admin thread'}
              </Alert>
            )}

            {adminMode && composerMode === 'private' && (
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel id="private-recipient-label">Mention Member</InputLabel>
                <Select
                  labelId="private-recipient-label"
                  value={privateRecipientId}
                  label="Mention Member"
                  onChange={(event) => setPrivateRecipientId(event.target.value)}
                >
                  {availablePrivateRecipients.map((member) => (
                    <MenuItem key={member._id} value={member._id}>
                      @{member.first_name} {member.last_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            {/* File attachment preview */}
            {attachedFile && (
              <Box sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1, p: 1.25, borderRadius: 1, bgcolor: 'action.hover' }}>
                <AttachFileIcon fontSize="small" color="primary" />
                <Typography variant="caption" sx={{ flex: 1, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {attachedFile.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {(attachedFile.size / 1024).toFixed(1)} KB
                </Typography>
                <Button size="small" color="error" onClick={() => setAttachedFile(null)}>✕</Button>
              </Box>
            )}

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              style={{ display: 'none' }}
              accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.mp4,.mp3"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setAttachedFile(file);
                e.target.value = '';
              }}
            />

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <TextField
                fullWidth
                multiline
                minRows={3}
                maxRows={6}
                value={composer}
                onChange={(event) => setComposer(event.target.value)}
                placeholder={
                  adminMode
                    ? composerMode === 'private'
                      ? 'Write a private @mention...'
                      : 'Write a group message...'
                    : 'Write your message...'
                }
              />
              <Stack spacing={1} sx={{ minWidth: { xs: '100%', sm: 140 } }}>
                <Button
                  variant="outlined"
                  startIcon={<AttachFileIcon />}
                  onClick={() => fileInputRef.current?.click()}
                  fullWidth
                >
                  Attach
                </Button>
                <Button
                  variant="contained"
                  startIcon={<SendIcon />}
                  onClick={handleSendMessage}
                  disabled={sending || (!composer.trim() && !attachedFile)}
                  fullWidth
                >
                  {sending ? <CircularProgress size={22} color="inherit" /> : 'Send'}
                </Button>
              </Stack>
            </Stack>
          </Box>

        </>
      )}
    </Card>
  );

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: theme.palette.background.default }}>
      <AppBar position="sticky">
        <Toolbar sx={{ flexWrap: 'wrap', gap: 1.25, py: { xs: 1, sm: 0 } }}>
          <Button
            color="inherit"
            startIcon={<ArrowBackIcon />}
            onClick={handleBack}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            Back
          </Button>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
            {adminMode ? 'Admin Chats' : 'Chats'}
          </Typography>
          {adminMode && (
            <Button
              color="inherit"
              startIcon={<AddIcon />}
              onClick={() => navigate('/admin/groups/create')}
              sx={{ width: { xs: '100%', sm: 'auto' } }}
            >
              Create Group
            </Button>
          )}
          <NotificationMenu />
          <Button color="inherit" onClick={handleLogout} sx={{ width: { xs: '100%', sm: 'auto' } }}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: { xs: 2, md: 3 } }}>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, fontSize: { xs: '1.65rem', sm: '2.2rem' } }}>
            Chat workspace
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {adminMode
              ? 'Public messages go to the full group. Private @mentions stay between you and the selected member.'
              : 'Public messages stay in the group. Private @mentions remain only between you and the admin.'}
          </Typography>
        </Box>

        {isMobile ? (
          mobileView === 'list' || !selectedGroupId ? renderSidebar() : renderThread()
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '320px minmax(0, 1fr)',
              gap: 2,
              alignItems: 'stretch',
            }}
          >
            {renderSidebar()}
            {renderThread()}
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default ChatsPage;
