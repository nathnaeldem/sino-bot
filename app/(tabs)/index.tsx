import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import ApiService from '../../services/ApiService';

interface Material {
  id: number;
  name: string;
  unit_of_measure: string;
  description: string;
}

interface Transporter {
  id: number;
  name: string;
  phone_number: string;
  verification_status: string;
  company_name: string;
  truck_capacity_in_tons: number;
  is_available: boolean;
}

export default function MaterialsScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [transporters, setTransporters] = useState<Transporter[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingTransporters, setIsLoadingTransporters] = useState(false);

  useEffect(() => {
    loadMaterials();
  }, []);

  const loadMaterials = async () => {
    try {
      const response = await ApiService.getMaterials();
      if (response.success && response.data) {
        setMaterials(response.data);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load materials');
    } finally {
      setIsLoading(false);
    }
  };

  const loadTransporters = async (materialId: number) => {
    setIsLoadingTransporters(true);
    try {
      const response = await ApiService.getTransportersByMaterial(materialId);
      if (response.success && response.data) {
        setTransporters(response.data);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load transporters');
    } finally {
      setIsLoadingTransporters(false);
    }
  };

  const handleMaterialSelect = (material: Material) => {
    setSelectedMaterial(material);
    loadTransporters(material.id);
  };

  const handleCreateOrder = (transporter: Transporter) => {
    if (!selectedMaterial) return;
    
    // Navigate to order creation screen with material and transporter data
    router.push({
      pathname: '/orders/create-material-order',
      params: {
        material: JSON.stringify(selectedMaterial),
        transporter: JSON.stringify(transporter)
      }
    });
  };

  if (isLoading) {
    return <LoadingSpinner text="Loading materials..." />;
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
          Construction Materials
        </Text>
        <Text style={{
          fontSize: theme.fontSize.md,
          color: theme.colors.white,
          opacity: 0.9,
        }}>
          Find quality materials for your construction needs
        </Text>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: theme.spacing.lg }}>
        {!selectedMaterial ? (
          <View>
            <Text style={{
              fontSize: theme.fontSize.lg,
              fontWeight: '600',
              color: theme.colors.text,
              marginBottom: theme.spacing.md,
            }}>
              Available Materials
            </Text>
            
            {materials.map((material) => (
              <TouchableOpacity
                key={material.id}
                onPress={() => handleMaterialSelect(material)}
                style={{ marginBottom: theme.spacing.md }}
              >
                <Card>
                  <Text style={{
                    fontSize: theme.fontSize.lg,
                    fontWeight: '600',
                    color: theme.colors.text,
                    marginBottom: theme.spacing.xs,
                  }}>
                    {material.name}
                  </Text>
                  <Text style={{
                    fontSize: theme.fontSize.sm,
                    color: theme.colors.textSecondary,
                    marginBottom: theme.spacing.xs,
                  }}>
                    Unit: {material.unit_of_measure}
                  </Text>
                  {material.description && (
                    <Text style={{
                      fontSize: theme.fontSize.sm,
                      color: theme.colors.textSecondary,
                    }}>
                      {material.description}
                    </Text>
                  )}
                </Card>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View>
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: theme.spacing.lg,
            }}>
              <Button
                title="← Back"
                onPress={() => {
                  setSelectedMaterial(null);
                  setTransporters([]);
                }}
                variant="outline"
                size="small"
              />
              <Text style={{
                fontSize: theme.fontSize.lg,
                fontWeight: '600',
                color: theme.colors.text,
                marginLeft: theme.spacing.md,
              }}>
                {selectedMaterial.name} Suppliers
              </Text>
            </View>

            {isLoadingTransporters ? (
              <LoadingSpinner text="Loading transporters..." />
            ) : transporters.length === 0 ? (
              <Card>
                <Text style={{
                  fontSize: theme.fontSize.md,
                  color: theme.colors.textSecondary,
                  textAlign: 'center',
                  padding: theme.spacing.lg,
                }}>
                  No transporters available for this material
                </Text>
              </Card>
            ) : (
              transporters.map((transporter) => (
                <Card key={transporter.id} style={{ marginBottom: theme.spacing.md }}>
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
                    </View>
                    <View style={{
                      backgroundColor: transporter.verification_status === 'fully_verified' 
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
                        {transporter.verification_status === 'fully_verified' ? 'VERIFIED' : 'BASIC'}
                      </Text>
                    </View>
                  </View>

                  <Text style={{
                    fontSize: theme.fontSize.sm,
                    color: theme.colors.textSecondary,
                    marginBottom: theme.spacing.sm,
                  }}>
                    Capacity: {transporter.truck_capacity_in_tons} tons
                  </Text>

                  <Text style={{
                    fontSize: theme.fontSize.sm,
                    color: theme.colors.textSecondary,
                    marginBottom: theme.spacing.md,
                  }}>
                    Phone: {transporter.phone_number}
                  </Text>

                  {user?.user_type === 'buyer' && (
                    <Button
                      title="Create Order"
                      onPress={() => handleCreateOrder(transporter)}
                      size="small"
                    />
                  )}
                </Card>
              ))
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
