import { Image } from 'expo-image';
import { Platform, StyleSheet } from 'react-native';

import { Collapsible } from '@/components/Collapsible';
import { ExternalLink } from '@/components/ExternalLink';
import ParallaxScrollView from '@/components/ParallaxScrollView';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { IconSymbol } from '@/components/ui/IconSymbol';

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import ApiService from '../../services/ApiService';

interface Vehicle {
  id: number;
  vehicle_type: string;
  model: string;
  description: string;
  rental_rate_etb_per_day: number;
  image_url?: string;
  transporter_name: string;
  phone_number: string;
  verification_status: string;
  company_name: string;
}

export default function VehiclesScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedVehicleType, setSelectedVehicleType] = useState<string>('');

  const vehicleTypes = ['Excavator', 'Dump Truck', 'Crane', 'Bulldozer', 'Loader', 'Grader'];

  useEffect(() => {
    loadVehicles();
  }, [selectedVehicleType]);

  const loadVehicles = async () => {
    setIsLoading(true);
    try {
      const filters = selectedVehicleType ? { vehicle_type: selectedVehicleType } : undefined;
      const response = await ApiService.getVehicles(filters);
      if (response.success && response.data) {
        setVehicles(response.data);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load vehicles');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRentVehicle = (vehicle: Vehicle) => {
    // Navigate to rental order creation screen with vehicle data
    router.push({
      pathname: '/orders/create-rental-order',
      params: {
        vehicle: JSON.stringify(vehicle)
      }
    });
  };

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
          Vehicle Rentals
        </Text>
        <Text style={{
          fontSize: theme.fontSize.md,
          color: theme.colors.white,
          opacity: 0.9,
        }}>
          Rent construction vehicles for your projects
        </Text>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: theme.spacing.lg }}>
        {/* Vehicle Type Filter */}
        <View style={{ marginBottom: theme.spacing.lg }}>
          <Text style={{
            fontSize: theme.fontSize.lg,
            fontWeight: '600',
            color: theme.colors.text,
            marginBottom: theme.spacing.md,
          }}>
            Vehicle Types
          </Text>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity
              onPress={() => setSelectedVehicleType('')}
              style={{
                backgroundColor: selectedVehicleType === '' ? theme.colors.primary : theme.colors.surface,
                paddingHorizontal: theme.spacing.md,
                paddingVertical: theme.spacing.sm,
                borderRadius: theme.borderRadius.md,
                marginRight: theme.spacing.sm,
                borderWidth: 1,
                borderColor: selectedVehicleType === '' ? theme.colors.primary : theme.colors.border,
              }}
            >
              <Text style={{
                color: selectedVehicleType === '' ? theme.colors.white : theme.colors.text,
                fontWeight: '600',
              }}>
                All
              </Text>
            </TouchableOpacity>
            
            {vehicleTypes.map((type) => (
              <TouchableOpacity
                key={type}
                onPress={() => setSelectedVehicleType(type)}
                style={{
                  backgroundColor: selectedVehicleType === type ? theme.colors.primary : theme.colors.surface,
                  paddingHorizontal: theme.spacing.md,
                  paddingVertical: theme.spacing.sm,
                  borderRadius: theme.borderRadius.md,
                  marginRight: theme.spacing.sm,
                  borderWidth: 1,
                  borderColor: selectedVehicleType === type ? theme.colors.primary : theme.colors.border,
                }}
              >
                <Text style={{
                  color: selectedVehicleType === type ? theme.colors.white : theme.colors.text,
                  fontWeight: '600',
                }}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Vehicles List */}
        {isLoading ? (
          <LoadingSpinner text="Loading vehicles..." />
        ) : vehicles.length === 0 ? (
          <Card>
            <Text style={{
              fontSize: theme.fontSize.md,
              color: theme.colors.textSecondary,
              textAlign: 'center',
              padding: theme.spacing.lg,
            }}>
              No vehicles available{selectedVehicleType ? ` for ${selectedVehicleType}` : ''}
            </Text>
          </Card>
        ) : (
          <View>
            <Text style={{
              fontSize: theme.fontSize.lg,
              fontWeight: '600',
              color: theme.colors.text,
              marginBottom: theme.spacing.md,
            }}>
              Available Vehicles ({vehicles.length})
            </Text>
            
            {vehicles.map((vehicle) => (
              <Card key={vehicle.id} style={{ marginBottom: theme.spacing.md }}>
                <View style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: theme.spacing.sm,
                }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{
                      fontSize: theme.fontSize.lg,
                      fontWeight: '600',
                      color: theme.colors.text,
                    }}>
                      {vehicle.vehicle_type}
                    </Text>
                    <Text style={{
                      fontSize: theme.fontSize.md,
                      color: theme.colors.textSecondary,
                    }}>
                      {vehicle.model}
                    </Text>
                  </View>
                  <View style={{
                    backgroundColor: vehicle.verification_status === 'fully_verified' 
                      ? theme.colors.success 
                      : theme.colors.warning,
                    paddingHorizontal: theme.spacing.sm,
                    paddingVertical: theme.spacing.xs,
                    borderRadius: theme.borderRadius.sm,
                  }}>
                    <Text style={{
                      fontSize: theme.fontSize.xs,
                      color: theme.colors.white,
                      fontWeight: '600',
                    }}>
                      {vehicle.verification_status === 'fully_verified' ? 'VERIFIED' : 'BASIC'}
                    </Text>
                  </View>
                </View>

                <Text style={{
                  fontSize: theme.fontSize.sm,
                  color: theme.colors.textSecondary,
                  marginBottom: theme.spacing.sm,
                }}>
                  {vehicle.description}
                </Text>

                <View style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: theme.spacing.md,
                }}>
                  <View>
                    <Text style={{
                      fontSize: theme.fontSize.sm,
                      color: theme.colors.textSecondary,
                    }}>
                      Owner: {vehicle.transporter_name}
                    </Text>
                    {vehicle.company_name && (
                      <Text style={{
                        fontSize: theme.fontSize.sm,
                        color: theme.colors.textSecondary,
                      }}>
                        Company: {vehicle.company_name}
                      </Text>
                    )}
                    <Text style={{
                      fontSize: theme.fontSize.sm,
                      color: theme.colors.textSecondary,
                    }}>
                      Phone: {vehicle.phone_number}
                    </Text>
                  </View>
                  
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{
                      fontSize: theme.fontSize.lg,
                      fontWeight: 'bold',
                      color: theme.colors.primary,
                    }}>
                      {vehicle.rental_rate_etb_per_day} ETB
                    </Text>
                    <Text style={{
                      fontSize: theme.fontSize.sm,
                      color: theme.colors.textSecondary,
                    }}>
                      per day
                    </Text>
                  </View>
                </View>

                {user?.user_type === 'buyer' && (
                  <Button
                    title="Rent Vehicle"
                    onPress={() => handleRentVehicle(vehicle)}
                    size="small"
                  />
                )}
              </Card>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  headerImage: {
    color: '#808080',
    bottom: -90,
    left: -35,
    position: 'absolute',
  },
  titleContainer: {
    flexDirection: 'row',
    gap: 8,
  },
});
