import React, { useEffect, useMemo, useState } from 'react';
import {
  Badge,
  Box,
  Button,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Menu,
  Typography,
} from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import { toast } from 'react-toastify';
import { notificationService } from '../services/api';
import { connectUserSocket } from '../services/socket';
import { useAuthStore } from '../store';

const NotificationMenu = () => {
  const { user, isAuthenticated } = useAuthStore();
  const [anchorEl, setAnchorEl] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const open = Boolean(anchorEl);

  const unreadCount = useMemo(
    () => notifications.filter((notification) => notification.status === 'sent').length,
    [notifications]
  );

  useEffect(() => {
    if (!isAuthenticated || !user?._id) {
      setNotifications([]);
      return undefined;
    }

    let mounted = true;
    notificationService
      .getNotifications()
      .then((response) => {
        if (mounted) {
          setNotifications(response.data.notifications || []);
        }
      })
      .catch(() => {});

    const socket = connectUserSocket(user._id);
    const handleNotification = (notification) => {
      if (!notification?._id) {
        return;
      }
      setNotifications((current) => [
        notification,
        ...current.filter((existing) => existing._id !== notification._id),
      ]);
      toast.info(notification.title || 'New notification');
    };

    socket.on('notification', handleNotification);

    return () => {
      mounted = false;
      socket.off('notification', handleNotification);
    };
  }, [isAuthenticated, user?._id]);

  const markAsRead = async (notification) => {
    if (notification.status !== 'sent') {
      return;
    }

    try {
      const response = await notificationService.markAsRead(notification._id);
      setNotifications((current) =>
        current.map((existing) =>
          existing._id === notification._id ? response.data.notification : existing
        )
      );
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update notification');
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <>
      <IconButton color="inherit" onClick={(event) => setAnchorEl(event.currentTarget)} aria-label="Notifications">
        <Badge badgeContent={unreadCount} color="error">
          <NotificationsIcon />
        </Badge>
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={() => setAnchorEl(null)}
        PaperProps={{
          sx: { width: { xs: 320, sm: 420 }, maxWidth: 'calc(100vw - 32px)' },
        }}
      >
        <Box sx={{ px: 2, py: 1.25 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
            Notifications
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {unreadCount} unread
          </Typography>
        </Box>
        <Divider />
        {notifications.length === 0 ? (
          <Box sx={{ px: 2, py: 3 }}>
            <Typography variant="body2" color="text.secondary">
              No notifications yet.
            </Typography>
          </Box>
        ) : (
          <List dense sx={{ py: 0, maxHeight: 420, overflowY: 'auto' }}>
            {notifications.map((notification) => (
              <ListItem
                key={notification._id}
                alignItems="flex-start"
                sx={{
                  bgcolor: notification.status === 'sent' ? 'action.hover' : 'transparent',
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                }}
                secondaryAction={
                  notification.status === 'sent' ? (
                    <Button size="small" onClick={() => markAsRead(notification)}>
                      Read
                    </Button>
                  ) : null
                }
              >
                <ListItemText
                  primary={
                    <Typography variant="body2" sx={{ fontWeight: 800, pr: 7 }}>
                      {notification.title || 'Notification'}
                    </Typography>
                  }
                  secondary={
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', pr: 7 }}>
                      {notification.body}
                    </Typography>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}
      </Menu>
    </>
  );
};

export default NotificationMenu;
