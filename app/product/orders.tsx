import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import ApiService from '../../services/ApiService';

interface MaterialOrder {
  id: number;
  material_name: string;
  quantity: number;
  unit_of_measure: string;
  delivery_location: string;
  status: string;
  transporter_name?: string;
  created_at: string;
  total_cost?: number;
}

interface RentalOrder {
  id: number;
  vehicle_type: string;
  model: string;
  start_date: string;
  end_date: string;
  pickup_location: string;
  status: string;
  transporter_name?: string;
  created_at: string;
  total_cost: number;
}

export default function OrdersScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [materialOrders, setMaterialOrders] = useState<MaterialOrder[]>([]);
  const [rentalOrders, setRentalOrders] = useState<RentalOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'materials' | 'rentals'>('materials');

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setIsLoading(true);
    try {
      const [materialResponse, rentalResponse] = await Promise.all([
        ApiService.getMaterialOrders(),
        ApiService.getRentalOrders()
      ]);

      if (materialResponse.success && materialResponse.data) {
        setMaterialOrders(materialResponse.data);
      }

      if (rentalResponse.success && rentalResponse.data) {
        setRentalOrders(rentalResponse.data);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load orders');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return theme.colors.warning;
      case 'accepted':
        return theme.colors.primary;
      case 'in_progress':
        return theme.colors.info;
      case 'delivered':
      case 'completed':
        return theme.colors.success;
      case 'cancelled':
        return theme.colors.error;
      default:
        return theme.colors.textSecondary;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const renderMaterialOrders = () => (
    <View>
      {materialOrders.length === 0 ? (
        <Card>
          <Text style={{
            fontSize: theme.fontSize.md,
            color: theme.colors.textSecondary,
            textAlign: 'center',
            padding: theme.spacing.lg,
          }}>
            No material orders found
          </Text>
        </Card>
      ) : (
        materialOrders.map((order) => (
          <Card key={order.id} style={{ marginBottom: theme.spacing.md }}>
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
                  {order.material_name}
                </Text>
                <Text style={{
                  fontSize: theme.fontSize.sm,
                  color: theme.colors.textSecondary,
                }}>
                  Order #{order.id}
                </Text>
              </View>
              <View style={{
                backgroundColor: getStatusColor(order.status),
                paddingHorizontal: theme.spacing.sm,
                paddingVertical: theme.spacing.xs,
                borderRadius: theme.borderRadius.sm,
              }}>
                <Text style={{
                  fontSize: theme.fontSize.xs,
                  color: theme.colors.white,
                  fontWeight: '600',
                  textTransform: 'uppercase',
                }}>
                  {order.status}
                </Text>
              </View>
            </View>

            <Text style={{
              fontSize: theme.fontSize.sm,
              color: theme.colors.textSecondary,
              marginBottom: theme.spacing.xs,
            }}>
              Quantity: {order.quantity} {order.unit_of_measure}
            </Text>

            <Text style={{
              fontSize: theme.fontSize.sm,
              color: theme.colors.textSecondary,
              marginBottom: theme.spacing.xs,
            }}>
              Delivery: {order.delivery_location}
            </Text>

            {order.transporter_name && (
              <Text style={{
                fontSize: theme.fontSize.sm,
                color: theme.colors.textSecondary,
                marginBottom: theme.spacing.xs,
              }}>
                Transporter: {order.transporter_name}
              </Text>
            )}

            <Text style={{
              fontSize: theme.fontSize.sm,
              color: theme.colors.textSecondary,
              marginBottom: theme.spacing.md,
            }}>
              Ordered: {formatDate(order.created_at)}
            </Text>

            {order.total_cost && (
              <Text style={{
                fontSize: theme.fontSize.md,
                fontWeight: 'bold',
                color: theme.colors.primary,
                marginBottom: theme.spacing.sm,
              }}>
                Total: {order.total_cost} ETB
              </Text>
            )}
          </Card>
        ))
      )}
    </View>
  );

  const renderRentalOrders = () => (
    <View>
      {rentalOrders.length === 0 ? (
        <Card>
          <Text style={{
            fontSize: theme.fontSize.md,
            color: theme.colors.textSecondary,
            textAlign: 'center',
            padding: theme.spacing.lg,
          }}>
            No rental orders found
          </Text>
        </Card>
      ) : (
        rentalOrders.map((order) => (
          <Card key={order.id} style={{ marginBottom: theme.spacing.md }}>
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
                  {order.vehicle_type}
                </Text>
                <Text style={{
                  fontSize: theme.fontSize.sm,
                  color: theme.colors.textSecondary,
                }}>
                  {order.model} - Order #{order.id}
                </Text>
              </View>
              <View style={{
                backgroundColor: getStatusColor(order.status),
                paddingHorizontal: theme.spacing.sm,
                paddingVertical: theme.spacing.xs,
                borderRadius: theme.borderRadius.sm,
              }}>
                <Text style={{
                  fontSize: theme.fontSize.xs,
                  color: theme.colors.white,
                  fontWeight: '600',
                  textTransform: 'uppercase',
                }}>
                  {order.status}
                </Text>
              </View>
            </View>

            <Text style={{
              fontSize: theme.fontSize.sm,
              color: theme.colors.textSecondary,
              marginBottom: theme.spacing.xs,
            }}>
              Period: {formatDate(order.start_date)} - {formatDate(order.end_date)}
            </Text>

            <Text style={{
              fontSize: theme.fontSize.sm,
              color: theme.colors.textSecondary,
              marginBottom: theme.spacing.xs,
            }}>
              Pickup: {order.pickup_location}
            </Text>

            {order.transporter_name && (
              <Text style={{
                fontSize: theme.fontSize.sm,
                color: theme.colors.textSecondary,
                marginBottom: theme.spacing.xs,
              }}>
                Owner: {order.transporter_name}
              </Text>
            )}

            <Text style={{
              fontSize: theme.fontSize.sm,
              color: theme.colors.textSecondary,
              marginBottom: theme.spacing.md,
            }}>
              Booked: {formatDate(order.created_at)}
            </Text>

            <Text style={{
              fontSize: theme.fontSize.md,
              fontWeight: 'bold',
              color: theme.colors.primary,
              marginBottom: theme.spacing.sm,
            }}>
              Total: {order.total_cost} ETB
            </Text>
          </Card>
        ))
      )}
    </View>
  );

  if (isLoading) {
    return <LoadingSpinner text="Loading orders..." />;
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
          My Orders
        </Text>
        <Text style={{
          fontSize: theme.fontSize.md,
          color: theme.colors.white,
          opacity: 0.9,
        }}>
          Track your material and rental orders
        </Text>
      </View>

      {/* Tab Navigation */}
      <View style={{
        flexDirection: 'row',
        backgroundColor: theme.colors.surface,
        margin: theme.spacing.lg,
        borderRadius: theme.borderRadius.md,
        padding: theme.spacing.xs,
      }}>
        <TouchableOpacity
          onPress={() => setActiveTab('materials')}
          style={{
            flex: 1,
            backgroundColor: activeTab === 'materials' ? theme.colors.primary : 'transparent',
            paddingVertical: theme.spacing.sm,
            borderRadius: theme.borderRadius.sm,
            alignItems: 'center',
          }}
        >
          <Text style={{
            color: activeTab === 'materials' ? theme.colors.white : theme.colors.text,
            fontWeight: '600',
          }}>
            Materials ({materialOrders.length})
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          onPress={() => setActiveTab('rentals')}
          style={{
            flex: 1,
            backgroundColor: activeTab === 'rentals' ? theme.colors.primary : 'transparent',
            paddingVertical: theme.spacing.sm,
            borderRadius: theme.borderRadius.sm,
            alignItems: 'center',
          }}
        >
          <Text style={{
            color: activeTab === 'rentals' ? theme.colors.white : theme.colors.text,
            fontWeight: '600',
          }}>
            Rentals ({rentalOrders.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Orders List */}
      <ScrollView 
        style={{ flex: 1 }} 
        contentContainerStyle={{ padding: theme.spacing.lg, paddingTop: 0 }}
      >
        {activeTab === 'materials' ? renderMaterialOrders() : renderRentalOrders()}
      </ScrollView>
    </View>
  );
}
