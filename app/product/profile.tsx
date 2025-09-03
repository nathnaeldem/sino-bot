import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import ApiService from '../../services/ApiService';

interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone_number: string;
  user_type: string;
  location?: string;
  created_at: string;
}

export default function ProfileScreen() {
  const { theme } = useTheme();
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    phone_number: '',
    location: '',
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setIsLoading(true);
    try {
      const response = await ApiService.getProfile();
      if (response.success && response.data) {
        setProfile(response.data);
        setEditForm({
          name: response.data.name,
          phone_number: response.data.phone_number,
          location: response.data.location || '',
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!editForm.name.trim() || !editForm.phone_number.trim()) {
      Alert.alert('Error', 'Name and phone number are required');
      return;
    }

    setIsSaving(true);
    try {
      const response = await ApiService.updateProfile(editForm);
      if (response.success) {
        setProfile({ ...profile!, ...editForm });
        setIsEditing(false);
        Alert.alert('Success', 'Profile updated successfully');
      } else {
        Alert.alert('Error', response.message || 'Failed to update profile');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout }
      ]
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return <LoadingSpinner text="Loading profile..." />;
  }

  if (!profile) {
    return (
      <View style={{ 
        flex: 1, 
        backgroundColor: theme.colors.background,
        justifyContent: 'center',
        alignItems: 'center',
        padding: theme.spacing.lg,
      }}>
        <Text style={{
          fontSize: theme.fontSize.lg,
          color: theme.colors.textSecondary,
          textAlign: 'center',
        }}>
          Failed to load profile
        </Text>
        <Button
          title="Retry"
          onPress={loadProfile}
          style={{ marginTop: theme.spacing.md }}
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {/* Header */}
      <View style={{
        padding: theme.spacing.lg,
        paddingTop: theme.spacing.xl + 20,
        backgroundColor: theme.colors.primary,
      }}>
        <Text style={{
          fontSize: theme.fontSize.xxl,
          fontWeight: 'bold',
          color: theme.colors.white,
          marginBottom: theme.spacing.xs,
        }}>
          My Profile
        </Text>
        <Text style={{
          fontSize: theme.fontSize.md,
          color: theme.colors.white,
          opacity: 0.9,
        }}>
          Manage your account information
        </Text>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: theme.spacing.lg }}>
        {/* Profile Information */}
        <Card style={{ marginBottom: theme.spacing.lg }}>
          <View style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: theme.spacing.md,
          }}>
            <Text style={{
              fontSize: theme.fontSize.lg,
              fontWeight: '600',
              color: theme.colors.text,
            }}>
              Profile Information
            </Text>
            
            {!isEditing && (
              <Button
                title="Edit"
                onPress={() => setIsEditing(true)}
                variant="outline"
                size="small"
              />
            )}
          </View>

          {isEditing ? (
            <View>
              <Input
                label="Full Name"
                value={editForm.name}
                onChangeText={(text) => setEditForm({ ...editForm, name: text })}
                placeholder="Enter your full name"
                style={{ marginBottom: theme.spacing.md }}
              />
              
              <Input
                label="Phone Number"
                value={editForm.phone_number}
                onChangeText={(text) => setEditForm({ ...editForm, phone_number: text })}
                placeholder="Enter your phone number"
                keyboardType="phone-pad"
                style={{ marginBottom: theme.spacing.md }}
              />
              
              <Input
                label="Location (Optional)"
                value={editForm.location}
                onChangeText={(text) => setEditForm({ ...editForm, location: text })}
                placeholder="Enter your location"
                style={{ marginBottom: theme.spacing.lg }}
              />

              <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                gap: theme.spacing.md,
              }}>
                <Button
                  title="Cancel"
                  onPress={() => {
                    setIsEditing(false);
                    setEditForm({
                      name: profile.name,
                      phone_number: profile.phone_number,
                      location: profile.location || '',
                    });
                  }}
                  variant="outline"
                  style={{ flex: 1 }}
                />
                
                <Button
                  title={isSaving ? "Saving..." : "Save"}
                  onPress={handleSaveProfile}
                  disabled={isSaving}
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          ) : (
            <View>
              <View style={{ marginBottom: theme.spacing.md }}>
                <Text style={{
                  fontSize: theme.fontSize.sm,
                  color: theme.colors.textSecondary,
                  marginBottom: theme.spacing.xs,
                }}>
                  Full Name
                </Text>
                <Text style={{
                  fontSize: theme.fontSize.md,
                  color: theme.colors.text,
                  fontWeight: '500',
                }}>
                  {profile.name}
                </Text>
              </View>

              <View style={{ marginBottom: theme.spacing.md }}>
                <Text style={{
                  fontSize: theme.fontSize.sm,
                  color: theme.colors.textSecondary,
                  marginBottom: theme.spacing.xs,
                }}>
                  Email Address
                </Text>
                <Text style={{
                  fontSize: theme.fontSize.md,
                  color: theme.colors.text,
                  fontWeight: '500',
                }}>
                  {profile.email}
                </Text>
              </View>

              <View style={{ marginBottom: theme.spacing.md }}>
                <Text style={{
                  fontSize: theme.fontSize.sm,
                  color: theme.colors.textSecondary,
                  marginBottom: theme.spacing.xs,
                }}>
                  Phone Number
                </Text>
                <Text style={{
                  fontSize: theme.fontSize.md,
                  color: theme.colors.text,
                  fontWeight: '500',
                }}>
                  {profile.phone_number}
                </Text>
              </View>

              <View style={{ marginBottom: theme.spacing.md }}>
                <Text style={{
                  fontSize: theme.fontSize.sm,
                  color: theme.colors.textSecondary,
                  marginBottom: theme.spacing.xs,
                }}>
                  Account Type
                </Text>
                <View style={{
                  backgroundColor: profile.user_type === 'transporter' ? theme.colors.primary : theme.colors.success,
                  paddingHorizontal: theme.spacing.sm,
                  paddingVertical: theme.spacing.xs,
                  borderRadius: theme.borderRadius.sm,
                  alignSelf: 'flex-start',
                }}>
                  <Text style={{
                    fontSize: theme.fontSize.sm,
                    color: theme.colors.white,
                    fontWeight: '600',
                    textTransform: 'capitalize',
                  }}>
                    {profile.user_type}
                  </Text>
                </View>
              </View>

              {profile.location && (
                <View style={{ marginBottom: theme.spacing.md }}>
                  <Text style={{
                    fontSize: theme.fontSize.sm,
                    color: theme.colors.textSecondary,
                    marginBottom: theme.spacing.xs,
                  }}>
                    Location
                  </Text>
                  <Text style={{
                    fontSize: theme.fontSize.md,
                    color: theme.colors.text,
                    fontWeight: '500',
                  }}>
                    {profile.location}
                  </Text>
                </View>
              )}

              <View>
                <Text style={{
                  fontSize: theme.fontSize.sm,
                  color: theme.colors.textSecondary,
                  marginBottom: theme.spacing.xs,
                }}>
                  Member Since
                </Text>
                <Text style={{
                  fontSize: theme.fontSize.md,
                  color: theme.colors.text,
                  fontWeight: '500',
                }}>
                  {formatDate(profile.created_at)}
                </Text>
              </View>
            </View>
          )}
        </Card>

        {/* Account Actions */}
        <Card>
          <Text style={{
            fontSize: theme.fontSize.lg,
            fontWeight: '600',
            color: theme.colors.text,
            marginBottom: theme.spacing.md,
          }}>
            Account Actions
          </Text>

          <Button
            title="Logout"
            onPress={handleLogout}
            variant="outline"
            style={{
              borderColor: theme.colors.error,
            }}
            textStyle={{
              color: theme.colors.error,
            }}
          />
        </Card>
      </ScrollView>
    </View>
  );
}
