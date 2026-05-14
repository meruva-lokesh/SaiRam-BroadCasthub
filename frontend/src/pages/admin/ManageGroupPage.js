import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  MenuItem,
  Select,
  Stack,
  TextField,
  Toolbar,
  Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteIcon from '@mui/icons-material/Delete';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import SaveIcon from '@mui/icons-material/Save';
import { toast } from 'react-toastify';
import { authService, groupService } from '../../services/api';
import NotificationMenu from '../../components/NotificationMenu';

const ManageGroupPage = () => {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const [group, setGroup] = useState(null);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [form, setForm] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [memberAction, setMemberAction] = useState(false);

  const memberIds = useMemo(
    () => new Set((group?.members || []).map((member) => member._id)),
    [group]
  );

  const usersAvailableToAdd = useMemo(
    () => availableUsers.filter((user) => !memberIds.has(user._id)),
    [availableUsers, memberIds]
  );

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [groupResponse, usersResponse] = await Promise.all([
        groupService.getGroup(groupId),
        authService.getUsers(),
      ]);
      const nextGroup = groupResponse.data.group;
      setGroup(nextGroup);
      setForm({
        name: nextGroup.name || '',
        description: nextGroup.description || '',
      });
      setAvailableUsers(usersResponse.data.users || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load group');
      navigate('/admin/dashboard');
    } finally {
      setLoading(false);
    }
  }, [groupId, navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async () => {
    const name = form.name.trim();
    if (!name) {
      toast.error('Group name is required');
      return;
    }

    try {
      setSaving(true);
      const response = await groupService.updateGroup(groupId, {
        name,
        description: form.description.trim(),
      });
      setGroup(response.data.group);
      toast.success('Group updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update group');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm('Delete this group? Members will lose access to this chat.');
    if (!confirmed) {
      return;
    }

    try {
      await groupService.deleteGroup(groupId);
      toast.success('Group deleted');
      navigate('/admin/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete group');
    }
  };

  const handleAddMember = async () => {
    if (!selectedUserId) {
      toast.error('Choose a user to add');
      return;
    }

    try {
      setMemberAction(true);
      const response = await groupService.addMember(groupId, { user_id: selectedUserId });
      setGroup(response.data.group);
      setSelectedUserId('');
      toast.success('Member added');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add member');
    } finally {
      setMemberAction(false);
    }
  };

  const handleRemoveMember = async (userId) => {
    try {
      setMemberAction(true);
      const response = await groupService.removeMember(groupId, { user_id: userId });
      setGroup(response.data.group);
      toast.success('Member removed');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove member');
    } finally {
      setMemberAction(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: theme.palette.background.default, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: theme.palette.background.default }}>
      <AppBar position="sticky">
        <Toolbar sx={{ flexWrap: 'wrap', gap: 1.25, py: { xs: 1, sm: 0 } }}>
          <Button color="inherit" startIcon={<ArrowBackIcon />} onClick={() => navigate('/admin/dashboard')} sx={{ width: { xs: '100%', sm: 'auto' } }}>
            Dashboard
          </Button>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
            Manage Group
          </Typography>
          <Button color="inherit" onClick={() => navigate(`/admin/chats/${groupId}`)} sx={{ width: { xs: '100%', sm: 'auto' } }}>
            Open Chat
          </Button>
          <NotificationMenu />
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
        <Stack spacing={3}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 800, fontSize: { xs: '1.7rem', sm: '2.2rem' } }}>
              {group?.name}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mt: 0.75 }}>
              Edit group details, manage members, or delete the group.
            </Typography>
          </Box>

          <Grid container spacing={2.5}>
            <Grid item xs={12} md={5}>
              <Card sx={{ borderRadius: 2 }}>
                <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
                  <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
                    Group Details
                  </Typography>
                  <Stack spacing={2}>
                    <TextField
                      label="Group Name"
                      value={form.name}
                      onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                      fullWidth
                    />
                    <TextField
                      label="Description"
                      value={form.description}
                      onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                      multiline
                      minRows={4}
                      fullWidth
                    />
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                      <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave} disabled={saving}>
                        {saving ? 'Saving...' : 'Save Changes'}
                      </Button>
                      <Button variant="outlined" color="error" startIcon={<DeleteIcon />} onClick={handleDelete}>
                        Delete Group
                      </Button>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={7}>
              <Card sx={{ borderRadius: 2 }}>
                <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
                  <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
                    Members
                  </Typography>

                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2 }}>
                    <FormControl fullWidth>
                      <InputLabel id="add-member-label">Add Member</InputLabel>
                      <Select
                        labelId="add-member-label"
                        value={selectedUserId}
                        label="Add Member"
                        onChange={(event) => setSelectedUserId(event.target.value)}
                      >
                        {usersAvailableToAdd.map((availableUser) => (
                          <MenuItem key={availableUser._id} value={availableUser._id}>
                            {availableUser.first_name} {availableUser.last_name} - {availableUser.email}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    <Button
                      variant="contained"
                      startIcon={<PersonAddIcon />}
                      onClick={handleAddMember}
                      disabled={memberAction || !selectedUserId}
                      sx={{ minWidth: { xs: '100%', sm: 150 } }}
                    >
                      Add
                    </Button>
                  </Stack>

                  <Divider />

                  <List sx={{ py: 0 }}>
                    {(group?.members || []).length === 0 ? (
                      <ListItem sx={{ px: 0 }}>
                        <ListItemText primary="No members yet" secondary="Add users to make this group useful." />
                      </ListItem>
                    ) : (
                      group.members.map((member) => (
                        <ListItem
                          key={member._id}
                          disableGutters
                          secondaryAction={
                            <IconButton edge="end" color="error" onClick={() => handleRemoveMember(member._id)} disabled={memberAction}>
                              <RemoveCircleOutlineIcon />
                            </IconButton>
                          }
                        >
                          <ListItemAvatar>
                            <Avatar sx={{ bgcolor: theme.palette.primary.main }}>
                              {member.first_name?.charAt(0)?.toUpperCase()}
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={`${member.first_name} ${member.last_name}`}
                            secondary={member.email}
                          />
                        </ListItem>
                      ))
                    )}
                  </List>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Stack>
      </Container>
    </Box>
  );
};

export default ManageGroupPage;
