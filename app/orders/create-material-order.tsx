import React, { useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import ApiService from '../../services/ApiService';

interface Transporter {
  id: number;
  name: string;
  phone_number: string;
  company_name: string;
  truck_capacity_in_tons: number;
  verification_status: string;
}

interface Material {
  id: number;
  name: string;
  unit_of_measure: string;
  description: string;
}

export default function CreateMaterialOrderScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams();
  
  // Parse params
  const material: Material = JSON.parse(params.material as string);
  const transporter: Transporter = JSON.parse(params.transporter as string);

  const [isLoading, setIsLoading] = useState(false);
  const [orderForm, setOrderForm] = useState({
    quantity: '',
    delivery_location: '',
    delivery_notes: '',
    expected_price: '',
  });

  const handleCreateOrder = async () => {
    // Validation
    if (!orderForm.quantity || !orderForm.delivery_location) {
      Alert.alert('Error', 'Please fill in quantity and delivery location');
      return;
    }

    const quantity = parseFloat(orderForm.quantity);
    if (isNaN(quantity) || quantity <= 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return;
    }

    setIsLoading(true);
    try {
      const orderData = {
        material_id: material.id,
        transporter_id: transporter.id,
        quantity: quantity,
        delivery_location: orderForm.delivery_location.trim(),
        delivery_notes: orderForm.delivery_notes.trim(),
        expected_price: orderForm.expected_price ? parseFloat(orderForm.expected_price) : undefined,
      };

      const response = await ApiService.createMaterialOrder(orderData);
      
      if (response.success) {
        Alert.alert(
          'Success',
          'Material order created successfully! The transporter will be notified.',
          [
            {
              text: 'OK',
              onPress: () => router.push('/product/orders')
            }
          ]
        );
      } else {
        Alert.alert('Error', response.message || 'Failed to create order');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to create order. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner text="Creating order..." />;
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
          Create Material Order
        </Text>
        <Text style={{
          fontSize: theme.fontSize.md,
          color: theme.colors.white,
          opacity: 0.9,
        }}>
          Place your order for construction materials
        </Text>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: theme.spacing.lg }}>
        {/* Order Summary */}
        <Card style={{ marginBottom: theme.spacing.lg }}>
          <Text style={{
            fontSize: theme.fontSize.lg,
            fontWeight: '600',
            color: theme.colors.text,
            marginBottom: theme.spacing.md,
          }}>
            Order Summary
          </Text>

          <View style={{ marginBottom: theme.spacing.md }}>
            <Text style={{
              fontSize: theme.fontSize.sm,
              color: theme.colors.textSecondary,
              marginBottom: theme.spacing.xs,
            }}>
              Material
            </Text>
            <Text style={{
              fontSize: theme.fontSize.md,
              fontWeight: '600',
              color: theme.colors.text,
            }}>
              {material.name}
            </Text>
            <Text style={{
              fontSize: theme.fontSize.sm,
              color: theme.colors.textSecondary,
            }}>
              Unit: {material.unit_of_measure}
            </Text>
          </View>

          <View style={{ marginBottom: theme.spacing.md }}>
            <Text style={{
              fontSize: theme.fontSize.sm,
              color: theme.colors.textSecondary,
              marginBottom: theme.spacing.xs,
            }}>
              Supplier
            </Text>
            <Text style={{
              fontSize: theme.fontSize.md,
              fontWeight: '600',
              color: theme.colors.text,
            }}>
              {transporter.name}
            </Text>
            {transporter.company_name && (
              <Text style={{
                fontSize: theme.fontSize.sm,
                color: theme.colors.textSecondary,
              }}>
                {transporter.company_name}
              </Text>
            )}
            <Text style={{
              fontSize: theme.fontSize.sm,
              color: theme.colors.textSecondary,
            }}>
              Capacity: {transporter.truck_capacity_in_tons} tons
            </Text>
          </View>

          <View style={{
            backgroundColor: transporter.verification_status === 'fully_verified' 
              ? theme.colors.success 
              : theme.colors.warning,
            paddingHorizontal: theme.spacing.sm,
            paddingVertical: theme.spacing.xs,
            borderRadius: theme.borderRadius.sm,
            alignSelf: 'flex-start',
          }}>
            <Text style={{
              fontSize: theme.fontSize.xs,
              color: theme.colors.white,
              fontWeight: '600',
            }}>
              {transporter.verification_status === 'fully_verified' ? 'VERIFIED SUPPLIER' : 'BASIC VERIFICATION'}
            </Text>
          </View>
        </Card>

        {/* Order Details Form */}
        <Card style={{ marginBottom: theme.spacing.lg }}>
          <Text style={{
            fontSize: theme.fontSize.lg,
            fontWeight: '600',
            color: theme.colors.text,
            marginBottom: theme.spacing.md,
          }}>
            Order Details
          </Text>

          <Input
            label={`Quantity (${material.unit_of_measure})`}
            value={orderForm.quantity}
            onChangeText={(text) => setOrderForm({ ...orderForm, quantity: text })}
            placeholder={`Enter quantity in ${material.unit_of_measure}`}
            keyboardType="numeric"
            style={{ marginBottom: theme.spacing.md }}
            required
          />

          <Input
            label="Delivery Location"
            value={orderForm.delivery_location}
            onChangeText={(text) => setOrderForm({ ...orderForm, delivery_location: text })}
            placeholder="Enter full delivery address"
            multiline
            numberOfLines={3}
            style={{ marginBottom: theme.spacing.md }}
            required
          />

          <Input
            label="Expected Price (ETB) - Optional"
            value={orderForm.expected_price}
            onChangeText={(text) => setOrderForm({ ...orderForm, expected_price: text })}
            placeholder="Enter your expected price"
            keyboardType="numeric"
            style={{ marginBottom: theme.spacing.md }}
          />

          <Input
            label="Delivery Notes - Optional"
            value={orderForm.delivery_notes}
            onChangeText={(text) => setOrderForm({ ...orderForm, delivery_notes: text })}
            placeholder="Any special instructions or requirements"
            multiline
            numberOfLines={3}
            style={{ marginBottom: theme.spacing.lg }}
          />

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
              📋 Order Process:
            </Text>
            <Text style={{
              fontSize: theme.fontSize.sm,
              color: theme.colors.textSecondary,
              marginTop: theme.spacing.xs,
            }}>
              1. Your order will be sent to the supplier{'\n'}
              2. They will contact you to confirm details and pricing{'\n'}
              3. Upon agreement, delivery will be arranged{'\n'}
              4. Payment proof upload will be required after delivery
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
              title="Create Order"
              onPress={handleCreateOrder}
              style={{ flex: 1 }}
            />
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}
