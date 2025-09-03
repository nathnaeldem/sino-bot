import React, { useState } from 'react';
import { View, Text, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import ApiService from '../../services/ApiService';

interface Vehicle {
  id: number;
  vehicle_type: string;
  model: string;
  description: string;
  rental_rate_etb_per_day: number;
  transporter_name: string;
  phone_number: string;
  verification_status: string;
  company_name: string;
}

export default function CreateRentalOrderScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams();
  
  // Parse params
  const vehicle: Vehicle = JSON.parse(params.vehicle as string);

  const [isLoading, setIsLoading] = useState(false);
  const [orderForm, setOrderForm] = useState({
    start_date: '',
    end_date: '',
    pickup_location: '',
    rental_notes: '',
  });

  const calculateDays = () => {
    if (!orderForm.start_date || !orderForm.end_date) return 0;
    
    const start = new Date(orderForm.start_date);
    const end = new Date(orderForm.end_date);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays > 0 ? diffDays : 0;
  };

  const calculateTotalCost = () => {
    const days = calculateDays();
    return days * vehicle.rental_rate_etb_per_day;
  };

  const formatDateForInput = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  const handleDateChange = (field: 'start_date' | 'end_date', value: string) => {
    setOrderForm({ ...orderForm, [field]: value });
  };

  const handleCreateOrder = async () => {
    // Validation
    if (!orderForm.start_date || !orderForm.end_date || !orderForm.pickup_location) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const startDate = new Date(orderForm.start_date);
    const endDate = new Date(orderForm.end_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (startDate < today) {
      Alert.alert('Error', 'Start date cannot be in the past');
      return;
    }

    if (endDate <= startDate) {
      Alert.alert('Error', 'End date must be after start date');
      return;
    }

    setIsLoading(true);
    try {
      const orderData = {
        vehicle_id: vehicle.id,
        start_date: orderForm.start_date,
        end_date: orderForm.end_date,
        pickup_location: orderForm.pickup_location.trim(),
        rental_notes: orderForm.rental_notes.trim(),
      };

      const response = await ApiService.createRentalOrder(orderData);
      
      if (response.success) {
        Alert.alert(
          'Success',
          'Rental order created successfully! The vehicle owner will be notified.',
          [
            {
              text: 'OK',
              onPress: () => router.push('/product/orders')
            }
          ]
        );
      } else {
        Alert.alert('Error', response.message || 'Failed to create rental order');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to create rental order. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner text="Creating rental order..." />;
  }

  const days = calculateDays();
  const totalCost = calculateTotalCost();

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
          Create Rental Order
        </Text>
        <Text style={{
          fontSize: theme.fontSize.md,
          color: theme.colors.white,
          opacity: 0.9,
        }}>
          Book your construction vehicle rental
        </Text>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: theme.spacing.lg }}>
        {/* Vehicle Summary */}
        <Card style={{ marginBottom: theme.spacing.lg }}>
          <Text style={{
            fontSize: theme.fontSize.lg,
            fontWeight: '600',
            color: theme.colors.text,
            marginBottom: theme.spacing.md,
          }}>
            Vehicle Details
          </Text>

          <View style={{ marginBottom: theme.spacing.md }}>
            <Text style={{
              fontSize: theme.fontSize.md,
              fontWeight: '600',
              color: theme.colors.text,
            }}>
              {vehicle.vehicle_type} - {vehicle.model}
            </Text>
            <Text style={{
              fontSize: theme.fontSize.sm,
              color: theme.colors.textSecondary,
              marginTop: theme.spacing.xs,
            }}>
              {vehicle.description}
            </Text>
          </View>

          <View style={{ marginBottom: theme.spacing.md }}>
            <Text style={{
              fontSize: theme.fontSize.sm,
              color: theme.colors.textSecondary,
              marginBottom: theme.spacing.xs,
            }}>
              Owner
            </Text>
            <Text style={{
              fontSize: theme.fontSize.md,
              fontWeight: '600',
              color: theme.colors.text,
            }}>
              {vehicle.transporter_name}
            </Text>
            {vehicle.company_name && (
              <Text style={{
                fontSize: theme.fontSize.sm,
                color: theme.colors.textSecondary,
              }}>
                {vehicle.company_name}
              </Text>
            )}
          </View>

          <View style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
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
                {vehicle.verification_status === 'fully_verified' ? 'VERIFIED OWNER' : 'BASIC VERIFICATION'}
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
        </Card>

        {/* Rental Details Form */}
        <Card style={{ marginBottom: theme.spacing.lg }}>
          <Text style={{
            fontSize: theme.fontSize.lg,
            fontWeight: '600',
            color: theme.colors.text,
            marginBottom: theme.spacing.md,
          }}>
            Rental Details
          </Text>

          <Input
            label="Start Date"
            value={orderForm.start_date}
            onChangeText={(text) => handleDateChange('start_date', text)}
            placeholder="YYYY-MM-DD"
            style={{ marginBottom: theme.spacing.md }}
            required
          />

          <Input
            label="End Date"
            value={orderForm.end_date}
            onChangeText={(text) => handleDateChange('end_date', text)}
            placeholder="YYYY-MM-DD"
            style={{ marginBottom: theme.spacing.md }}
            required
          />

          <Input
            label="Pickup Location"
            value={orderForm.pickup_location}
            onChangeText={(text) => setOrderForm({ ...orderForm, pickup_location: text })}
            placeholder="Enter pickup address"
            multiline
            numberOfLines={3}
            style={{ marginBottom: theme.spacing.md }}
            required
          />

          <Input
            label="Rental Notes - Optional"
            value={orderForm.rental_notes}
            onChangeText={(text) => setOrderForm({ ...orderForm, rental_notes: text })}
            placeholder="Any special requirements or instructions"
            multiline
            numberOfLines={3}
            style={{ marginBottom: theme.spacing.lg }}
          />

          {/* Cost Calculation */}
          {days > 0 && (
            <View style={{
              backgroundColor: theme.colors.surface,
              padding: theme.spacing.md,
              borderRadius: theme.borderRadius.md,
              marginBottom: theme.spacing.lg,
            }}>
              <Text style={{
                fontSize: theme.fontSize.md,
                fontWeight: '600',
                color: theme.colors.text,
                marginBottom: theme.spacing.sm,
              }}>
                Cost Calculation
              </Text>
              
              <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginBottom: theme.spacing.xs,
              }}>
                <Text style={{
                  fontSize: theme.fontSize.sm,
                  color: theme.colors.textSecondary,
                }}>
                  Duration:
                </Text>
                <Text style={{
                  fontSize: theme.fontSize.sm,
                  color: theme.colors.text,
                  fontWeight: '500',
                }}>
                  {days} day{days > 1 ? 's' : ''}
                </Text>
              </View>

              <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginBottom: theme.spacing.xs,
              }}>
                <Text style={{
                  fontSize: theme.fontSize.sm,
                  color: theme.colors.textSecondary,
                }}>
                  Rate per day:
                </Text>
                <Text style={{
                  fontSize: theme.fontSize.sm,
                  color: theme.colors.text,
                  fontWeight: '500',
                }}>
                  {vehicle.rental_rate_etb_per_day} ETB
                </Text>
              </View>

              <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingTop: theme.spacing.sm,
                borderTopWidth: 1,
                borderTopColor: theme.colors.border,
              }}>
                <Text style={{
                  fontSize: theme.fontSize.md,
                  fontWeight: '600',
                  color: theme.colors.text,
                }}>
                  Total Cost:
                </Text>
                <Text style={{
                  fontSize: theme.fontSize.lg,
                  fontWeight: 'bold',
                  color: theme.colors.primary,
                }}>
                  {totalCost} ETB
                </Text>
              </View>
            </View>
          )}

          <View style={{
            backgroundColor: theme.colors.primary + '20',
            padding: theme.spacing.md,
            borderRadius: theme.borderRadius.md,
            marginBottom: theme.spacing.lg,
          }}>
            <Text style={{
              fontSize: theme.fontSize.sm,
              color: theme.colors.primary,
              fontWeight: '500',
            }}>
              🚛 Rental Process:
            </Text>
            <Text style={{
              fontSize: theme.fontSize.sm,
              color: theme.colors.textSecondary,
              marginTop: theme.spacing.xs,
            }}>
              1. Your rental request will be sent to the vehicle owner{'\n'}
              2. They will contact you to confirm availability and terms{'\n'}
              3. Upon agreement, pickup arrangements will be made{'\n'}
              4. Payment and security deposit details will be discussed{'\n'}
              5. Vehicle inspection will be done before and after rental
            </Text>
          </View>

          <View style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            gap: theme.spacing.md,
          }}>
            <Button
              title="Cancel"
              onPress={() => router.back()}
              variant="outline"
              style={{ flex: 1 }}
            />
            
            <Button
              title="Create Rental Order"
              onPress={handleCreateOrder}
              style={{ flex: 1 }}
            />
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}
