import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Card,
  CardContent,
  TextField,
  Button,
  AppBar,
  Toolbar,
  Typography,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  ListItemText,
  Alert,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { toast } from 'react-toastify';
import { authService, groupService } from '../../services/api';
import { useGroupStore } from '../../store/index';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import NotificationMenu from '../../components/NotificationMenu';

const validationSchema = yup.object({
  name: yup.string('Enter group name').required('Group name is required'),
  description: yup.string('Enter description').optional(),
});

const CreateGroupPage = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const { addGroup } = useGroupStore();
  const [loading, setLoading] = useState(false);
  const [usersLoading, setUsersLoading] = useState(true);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [selectedMembers, setSelectedMembers] = useState([]);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        setUsersLoading(true);
        const response = await authService.getUsers();
        setAvailableUsers(response.data.users || []);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load users');
      } finally {
        setUsersLoading(false);
      }
    };

    loadUsers();
  }, []);

  const formik = useFormik({
    initialValues: {
      name: '',
      description: '',
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        setLoading(true);
        const response = await groupService.createGroup({
          ...values,
          member_ids: selectedMembers,
        });
        const group = response.data.group;
        addGroup(group);
        toast.success('Group created successfully!');
        navigate(`/admin/chats/${group._id}`);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to create group');
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: theme.palette.background.default }}>
      <AppBar position="sticky">
        <Toolbar sx={{ flexWrap: 'wrap', gap: 1.25, py: { xs: 1, sm: 0 } }}>
          <Button color="inherit" startIcon={<ArrowBackIcon />} onClick={() => navigate('/admin/dashboard')} sx={{ width: { xs: '100%', sm: 'auto' } }}>
            Back
          </Button>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700, ml: { xs: 0, sm: 2 }, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
            Create New Group
          </Typography>
          <NotificationMenu />
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ py: { xs: 3, sm: 6 } }}>
        <Card>
          <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 3, fontSize: { xs: '1.4rem', sm: '1.8rem' } }}>
              Create a New Group
            </Typography>

            <Alert severity="info" sx={{ mb: 3 }}>
              Add members right now. They will join the group immediately and receive a notification.
            </Alert>

            <Box component="form" onSubmit={formik.handleSubmit}>
              <TextField
                fullWidth
                id="name"
                name="name"
                label="Group Name"
                placeholder="Enter group name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.name && Boolean(formik.errors.name)}
                helperText={formik.touched.name && formik.errors.name}
                margin="normal"
              />

              <TextField
                fullWidth
                id="description"
                name="description"
                label="Description"
                placeholder="Enter group description"
                multiline
                rows={4}
                value={formik.values.description}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.description && Boolean(formik.errors.description)}
                helperText={formik.touched.description && formik.errors.description}
                margin="normal"
              />

              <FormControl fullWidth margin="normal" disabled={usersLoading}>
                <InputLabel id="member-select-label">Add Members</InputLabel>
                <Select
                  labelId="member-select-label"
                  multiple
                  value={selectedMembers}
                  label="Add Members"
                  onChange={(event) => setSelectedMembers(event.target.value)}
                  renderValue={(selected) =>
                    availableUsers
                      .filter((availableUser) => selected.includes(availableUser._id))
                      .map((availableUser) => `${availableUser.first_name} ${availableUser.last_name}`)
                      .join(', ')
                  }
                >
                  {availableUsers.map((availableUser) => (
                    <MenuItem key={availableUser._id} value={availableUser._id}>
                      <Checkbox checked={selectedMembers.includes(availableUser._id)} />
                      <ListItemText primary={`${availableUser.first_name} ${availableUser.last_name}`} secondary={availableUser.email} />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {usersLoading ? 'Loading users...' : `${selectedMembers.length} members selected`}
              </Typography>

              <Box sx={{ display: 'flex', gap: 2, mt: 4, flexDirection: { xs: 'column', sm: 'row' } }}>
                <Button
                  variant="outlined"
                  fullWidth
                  onClick={() => navigate('/admin/dashboard')}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  fullWidth
                  type="submit"
                  disabled={loading}
                >
                  {loading ? <CircularProgress size={24} /> : 'Create Group'}
                </Button>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default CreateGroupPage;
