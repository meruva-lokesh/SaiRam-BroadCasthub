import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import ChatIcon from '@mui/icons-material/Chat';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import GroupsIcon from '@mui/icons-material/Groups';
import PersonIcon from '@mui/icons-material/Person';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar';
import { accessRequestService, groupService, authService } from '../../services/api';
import { useAuthStore } from '../../store';

const DashboardPage = ({ adminMode = false }) => {
  const navigate = useNavigate();
  const theme = useTheme();
  const { user } = useAuthStore();
  const [groups, setGroups] = useState([]);
  const [requests, setRequests] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [requestMessage, setRequestMessage] = useState('');
  const [requestAssignments, setRequestAssignments] = useState({});
  const [rejectionReasons, setRejectionReasons] = useState({});
  const [loading, setLoading] = useState(true);
  const [requestLoading, setRequestLoading] = useState(false);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const [groupsResponse, requestsResponse] = await Promise.all([
          groupService.getGroups(),
          adminMode
            ? accessRequestService.getAll({ status: 'pending' })
            : accessRequestService.getMine(),
        ]);
        setGroups(groupsResponse.data.groups || []);
        if (adminMode) {
          setRequests(requestsResponse.data.requests || []);
          // Load pending users awaiting approval
          try {
            const pendingRes = await authService.getPendingUsers();
            setPendingUsers(pendingRes.data.users || []);
          } catch {
            // non-critical, ignore
          }
        } else {
          setMyRequests(requestsResponse.data.requests || []);
        }
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [adminMode]);

  const totalMembers = useMemo(
    () => groups.reduce((total, group) => total + (group.members?.length || 0), 0),
    [groups]
  );

  const pendingRequest = useMemo(
    () => myRequests.find((request) => request.status === 'pending'),
    [myRequests]
  );

  const openGroup = (groupId) => {
    navigate(adminMode ? `/admin/chats/${groupId}` : `/chats/${groupId}`);
  };

  const handleSendRequest = async () => {
    try {
      setRequestLoading(true);
      const response = await accessRequestService.create({ message: requestMessage });
      setMyRequests((current) => [response.data.accessRequest, ...current]);
      setRequestMessage('');
      toast.success('Request sent to admin');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send request');
    } finally {
      setRequestLoading(false);
    }
  };

  const handleApproveRequest = async (requestId) => {
    const groupId = requestAssignments[requestId];
    if (!groupId) {
      toast.error('Choose a group for this user');
      return;
    }

    try {
      const response = await accessRequestService.approve(requestId, { group_id: groupId });
      setRequests((current) => current.filter((request) => request._id !== requestId));
      setGroups((current) =>
        current.map((group) => (group._id === groupId ? response.data.group : group))
      );
      toast.success('User added to group');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve request');
    }
  };

  const handleRejectRequest = async (requestId) => {
    const reason = rejectionReasons[requestId]?.trim();
    if (!reason) {
      toast.error('Explain why you are rejecting this request');
      return;
    }

    try {
      await accessRequestService.reject(requestId, { reason });
      setRequests((current) => current.filter((request) => request._id !== requestId));
      toast.success('Request rejected');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject request');
    }
  };

  const handleApproveUser = async (userId) => {
    try {
      await authService.approveUser(userId);
      setPendingUsers((current) => current.filter((u) => u._id !== userId));
      toast.success('User approved! They will receive an email notification.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve user');
    }
  };

  const dashboardActions = adminMode
    ? [
        {
          label: 'Open Chat Workspace',
          description: 'Send group messages, private mentions, and replies.',
          icon: <ChatIcon />,
          onClick: () => navigate('/admin/chats'),
          variant: 'contained',
        },
        {
          label: 'Create Group',
          description: 'Build a new group and add users immediately.',
          icon: <GroupAddIcon />,
          onClick: () => navigate('/admin/groups/create'),
          variant: 'outlined',
        },
      ]
    : [
        {
          label: 'Open Chat Workspace',
          description: 'Read and reply across all groups you belong to.',
          icon: <ChatIcon />,
          onClick: () => navigate('/chats'),
          variant: 'contained',
        },
      ];

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: theme.palette.background.default }}>
      <Navbar />
      <Container maxWidth="xl" sx={{ py: { xs: 3, md: 4 } }}>
        <Stack spacing={3}>
          <Box sx={{ maxWidth: 760 }}>
            <Box sx={{ mb: 0.5 }}>
              <Typography variant="h4" sx={{ fontWeight: 800, fontSize: { xs: '1.7rem', sm: '2.2rem' } }}>
                {adminMode ? 'Admin Dashboard' : 'User Dashboard'}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mt: 0.75 }}>
                Welcome back, {user?.first_name}. {adminMode ? 'Manage groups and messages from one place.' : 'Keep up with every group you are part of.'}
              </Typography>
            </Box>
          </Box>

          <Grid container spacing={2}>
            <Grid item xs={12} sm={adminMode ? 4 : 6} md={adminMode ? 3 : 4}>
              <Card sx={{ height: '100%', borderRadius: 2 }}>
                <CardContent>
                  <GroupsIcon color="primary" sx={{ mb: 1 }} />
                  <Typography variant="h4" sx={{ fontWeight: 800 }}>
                    {groups.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {adminMode ? 'Groups managed' : 'Groups joined'}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            {adminMode && (
              <Grid item xs={12} sm={4} md={3}>
                <Card sx={{ height: '100%', borderRadius: 2 }}>
                  <CardContent>
                    <PersonIcon color="primary" sx={{ mb: 1 }} />
                    <Typography variant="h4" sx={{ fontWeight: 800 }}>
                      {totalMembers}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total memberships
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            )}
            <Grid item xs={12} sm={adminMode ? 4 : 6} md={adminMode ? 6 : 8}>
              <Card sx={{ height: '100%', borderRadius: 2 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                    Quick Actions
                  </Typography>
                  <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
                    {dashboardActions.map((action) => (
                      <Button
                        key={action.label}
                        variant={action.variant}
                        startIcon={action.icon}
                        onClick={action.onClick}
                        sx={{ justifyContent: 'flex-start', py: 1.2 }}
                      >
                        {action.label}
                      </Button>
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {adminMode ? (
            <>
            {/* ── Pending Users (account approval) ──────────────────── */}
            {pendingUsers.length > 0 && (
              <Card sx={{ borderRadius: 2, border: '1px solid', borderColor: 'warning.main' }}>
                <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <PersonAddIcon color="warning" />
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      Pending Account Approvals
                    </Typography>
                    <Chip size="small" label={pendingUsers.length} color="warning" />
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    These users signed up and are waiting for your approval before they can access the platform.
                  </Typography>
                  <Stack spacing={2}>
                    {pendingUsers.map((pu) => (
                      <Box key={pu._id} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5, p: 2, borderRadius: 2, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider' }}>
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {pu.first_name} {pu.last_name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">{pu.email}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            Registered: {new Date(pu.createdAt).toLocaleDateString()}
                          </Typography>
                        </Box>
                        <Button
                          variant="contained"
                          color="success"
                          size="small"
                          onClick={() => handleApproveUser(pu._id)}
                        >
                          Approve
                        </Button>
                      </Box>
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            )}

            {/* ── Group Access Requests ──────────────────────────────── */}
            <Card sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <PersonAddIcon color="primary" />
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    Group Access Requests
                  </Typography>
                </Box>
                {requests.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No pending requests right now.
                  </Typography>
                ) : (
                  <Stack spacing={2}>
                    {requests.map((request) => (
                      <Box key={request._id}>
                        <Grid container spacing={1.5} alignItems="center">
                          <Grid item xs={12} md={5}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                              {request.user_id?.first_name} {request.user_id?.last_name}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {request.user_id?.email}
                            </Typography>
                            {request.message && (
                              <Typography variant="body2" sx={{ mt: 0.75 }}>
                                {request.message}
                              </Typography>
                            )}
                          </Grid>
                          <Grid item xs={12} md={4}>
                            <FormControl fullWidth size="small">
                              <InputLabel id={`request-group-${request._id}`}>Add to Group</InputLabel>
                              <Select
                                labelId={`request-group-${request._id}`}
                                value={requestAssignments[request._id] || ''}
                                label="Add to Group"
                                onChange={(event) =>
                                  setRequestAssignments((current) => ({
                                    ...current,
                                    [request._id]: event.target.value,
                                  }))
                                }
                              >
                                {groups.map((group) => (
                                  <MenuItem key={group._id} value={group._id}>
                                    {group.name}
                                  </MenuItem>
                                ))}
                              </Select>
                            </FormControl>
                          </Grid>
                          <Grid item xs={12} md={3}>
                            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                              <Button variant="contained" onClick={() => handleApproveRequest(request._id)} disabled={groups.length === 0}>
                                Approve
                              </Button>
                            </Stack>
                          </Grid>
                          <Grid item xs={12} md={9}>
                            <TextField
                              fullWidth
                              size="small"
                              label="Reason if rejecting"
                              placeholder="Example: Please contact admin with your department details"
                              value={rejectionReasons[request._id] || ''}
                              onChange={(event) =>
                                setRejectionReasons((current) => ({
                                  ...current,
                                  [request._id]: event.target.value,
                                }))
                              }
                            />
                          </Grid>
                          <Grid item xs={12} md={3}>
                            <Button fullWidth variant="outlined" color="error" onClick={() => handleRejectRequest(request._id)}>
                              Reject with Reason
                            </Button>
                          </Grid>
                        </Grid>
                        <Divider sx={{ mt: 2 }} />
                      </Box>
                    ))}
                  </Stack>
                )}
              </CardContent>
            </Card>
            </> /* end adminMode fragment */
          ) : (
            <Card sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
                  Need Access to a Group?
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Send a request to the admin. They can add you to the right group from their dashboard.
                </Typography>
                {pendingRequest ? (
                  <Chip color="warning" label="Request pending with admin" />
                ) : (
                  <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Message to admin"
                      placeholder="Please add me to the updates group"
                      value={requestMessage}
                      onChange={(event) => setRequestMessage(event.target.value)}
                    />
                    <Button variant="contained" onClick={handleSendRequest} disabled={requestLoading}>
                      {requestLoading ? 'Sending...' : 'Send Request'}
                    </Button>
                  </Stack>
                )}
                {myRequests.length > 0 && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1 }}>
                      Recent Requests
                    </Typography>
                    <Stack spacing={1}>
                      {myRequests.slice(0, 3).map((request) => (
                        <Alert
                          key={request._id}
                          severity={
                            request.status === 'approved'
                              ? 'success'
                              : request.status === 'rejected'
                                ? 'error'
                                : 'warning'
                          }
                        >
                          {request.status === 'approved' && `Approved${request.group_id?.name ? ` for ${request.group_id.name}` : ''}.`}
                          {request.status === 'pending' && 'Pending with admin.'}
                          {request.status === 'rejected' && `Rejected: ${request.rejection_reason || 'No reason provided'}`}
                        </Alert>
                      ))}
                    </Stack>
                  </Box>
                )}
              </CardContent>
            </Card>
          )}

          <Box>
            <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>
              {adminMode ? 'Your Groups' : 'Your Group Memberships'}
            </Typography>

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress />
              </Box>
            ) : groups.length === 0 ? (
              <Alert
                severity={adminMode ? 'info' : 'warning'}
                action={
                  adminMode ? (
                    <Button color="inherit" size="small" onClick={() => navigate('/admin/groups/create')}>
                      Create
                    </Button>
                  ) : null
                }
              >
                {adminMode
                  ? 'No groups yet. Create your first group to start messaging.'
                  : 'You are not part of any groups yet. Ask an admin to add you.'}
              </Alert>
            ) : (
              <Grid container spacing={2}>
                {groups.map((group) => (
                  <Grid item xs={12} md={6} lg={4} key={group._id}>
                    <Card sx={{ height: '100%' }}>
                      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, height: '100%' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, alignItems: 'flex-start' }}>
                          <Box>
                            <Typography variant="h6" sx={{ fontWeight: 800 }}>
                              {group.name}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {group.description || 'No description added'}
                            </Typography>
                          </Box>
                          <Chip size="small" label={`${group.members?.length || 0} members`} />
                        </Box>

                        <Box sx={{ flexGrow: 1 }} />

                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                          <Button variant="outlined" startIcon={<ChatIcon />} onClick={() => openGroup(group._id)}>
                            Open Chat
                          </Button>
                          {adminMode && (
                            <Button variant="contained" onClick={() => navigate(`/admin/groups/${group._id}/manage`)}>
                              Manage
                            </Button>
                          )}
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        </Stack>
      </Container>
    </Box>
  );
};

export default DashboardPage;
