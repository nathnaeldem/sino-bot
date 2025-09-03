import React, { useState } from 'react';
import { View, Text, ScrollView, Alert, Image, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import ApiService from '../../services/ApiService';

interface Transaction {
  id: number;
  order_id: number;
  order_type: string;
  amount: number;
  payment_status: string;
  created_at: string;
}

export default function UploadProofScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams();
  
  // Parse transaction data from params
  const transaction: Transaction = JSON.parse(params.transaction as string);

  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageUri, setImageUri] = useState<string | null>(null);

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant camera roll permissions to upload payment proof.');
      return false;
    }
    return true;
  };

  const pickImage = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setImageUri(asset.uri);
        setSelectedImage(asset.base64 || null);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant camera permissions to take a photo.');
      return;
    }

    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setImageUri(asset.uri);
        setSelectedImage(asset.base64 || null);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const handleUploadProof = async () => {
    if (!selectedImage) {
      Alert.alert('Error', 'Please select or take a photo of your payment proof');
      return;
    }

    setIsLoading(true);
    try {
      const response = await ApiService.uploadPaymentProof(transaction.id, selectedImage);
      
      if (response.success) {
        Alert.alert(
          'Success',
          'Payment proof uploaded successfully! It will be reviewed by our team.',
          [
            {
              text: 'OK',
              onPress: () => router.push('/transactions/list')
            }
          ]
        );
      } else {
        Alert.alert('Error', response.message || 'Failed to upload payment proof');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to upload payment proof. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const showImageOptions = () => {
    Alert.alert(
      'Select Image',
      'Choose how you want to add your payment proof',
      [
        { text: 'Take Photo', onPress: takePhoto },
        { text: 'Choose from Gallery', onPress: pickImage },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  if (isLoading) {
    return <LoadingSpinner text="Uploading payment proof..." />;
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
          Upload Payment Proof
        </Text>
        <Text style={{
          fontSize: theme.fontSize.md,
          color: theme.colors.white,
          opacity: 0.9,
        }}>
          Submit proof of payment for verification
        </Text>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: theme.spacing.lg }}>
        {/* Transaction Details */}
        <Card style={{ marginBottom: theme.spacing.lg }}>
          <Text style={{
            fontSize: theme.fontSize.lg,
            fontWeight: '600',
            color: theme.colors.text,
            marginBottom: theme.spacing.md,
          }}>
            Transaction Details
          </Text>

          <View style={{ marginBottom: theme.spacing.sm }}>
            <Text style={{
              fontSize: theme.fontSize.sm,
              color: theme.colors.textSecondary,
              marginBottom: theme.spacing.xs,
            }}>
              Transaction ID
            </Text>
            <Text style={{
              fontSize: theme.fontSize.md,
              fontWeight: '600',
              color: theme.colors.text,
            }}>
              #{transaction.id}
            </Text>
          </View>

          <View style={{ marginBottom: theme.spacing.sm }}>
            <Text style={{
              fontSize: theme.fontSize.sm,
              color: theme.colors.textSecondary,
              marginBottom: theme.spacing.xs,
            }}>
              Order Type
            </Text>
            <Text style={{
              fontSize: theme.fontSize.md,
              fontWeight: '600',
              color: theme.colors.text,
              textTransform: 'capitalize',
            }}>
              {transaction.order_type} Order
            </Text>
          </View>

          <View style={{ marginBottom: theme.spacing.sm }}>
            <Text style={{
              fontSize: theme.fontSize.sm,
              color: theme.colors.textSecondary,
              marginBottom: theme.spacing.xs,
            }}>
              Amount
            </Text>
            <Text style={{
              fontSize: theme.fontSize.lg,
              fontWeight: 'bold',
              color: theme.colors.primary,
            }}>
              {transaction.amount} ETB
            </Text>
          </View>

          <View style={{
            backgroundColor: theme.colors.warning,
            paddingHorizontal: theme.spacing.sm,
            paddingVertical: theme.spacing.xs,
            borderRadius: theme.borderRadius.sm,
            alignSelf: 'flex-start',
          }}>
            <Text style={{
              fontSize: theme.fontSize.xs,
              color: theme.colors.white,
              fontWeight: '600',
              textTransform: 'uppercase',
            }}>
              {transaction.payment_status}
            </Text>
          </View>
        </Card>

        {/* Upload Section */}
        <Card style={{ marginBottom: theme.spacing.lg }}>
          <Text style={{
            fontSize: theme.fontSize.lg,
            fontWeight: '600',
            color: theme.colors.text,
            marginBottom: theme.spacing.md,
          }}>
            Payment Proof
          </Text>

          {imageUri ? (
            <View style={{ marginBottom: theme.spacing.md }}>
              <Image
                source={{ uri: imageUri }}
                style={{
                  width: '100%',
                  height: 200,
                  borderRadius: theme.borderRadius.md,
                  marginBottom: theme.spacing.sm,
                }}
                resizeMode="cover"
              />
              <Button
                title="Change Image"
                onPress={showImageOptions}
                variant="outline"
                size="small"
              />
            </View>
          ) : (
            <TouchableOpacity
              onPress={showImageOptions}
              style={{
                borderWidth: 2,
                borderColor: theme.colors.border,
                borderStyle: 'dashed',
                borderRadius: theme.borderRadius.md,
                padding: theme.spacing.xl,
                alignItems: 'center',
                marginBottom: theme.spacing.md,
              }}
            >
              <Text style={{
                fontSize: theme.fontSize.xl,
                marginBottom: theme.spacing.sm,
              }}>
                📷
              </Text>
              <Text style={{
                fontSize: theme.fontSize.md,
                fontWeight: '600',
                color: theme.colors.text,
                marginBottom: theme.spacing.xs,
              }}>
                Add Payment Proof
              </Text>
              <Text style={{
                fontSize: theme.fontSize.sm,
                color: theme.colors.textSecondary,
                textAlign: 'center',
              }}>
                Take a photo or choose from gallery
              </Text>
            </TouchableOpacity>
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
              marginBottom: theme.spacing.xs,
            }}>
              💡 Tips for good payment proof:
            </Text>
            <Text style={{
              fontSize: theme.fontSize.sm,
              color: theme.colors.textSecondary,
            }}>
              • Include transaction reference number{'\n'}
              • Show amount and recipient details{'\n'}
              • Ensure image is clear and readable{'\n'}
              • Include timestamp if available{'\n'}
              • Screenshots from banking apps are acceptable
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
              title="Upload Proof"
              onPress={handleUploadProof}
              disabled={!selectedImage}
              style={{ 
                flex: 1,
                opacity: selectedImage ? 1 : 0.5,
              }}
            />
          </View>
        </Card>

        {/* Process Information */}
        <Card>
          <Text style={{
            fontSize: theme.fontSize.lg,
            fontWeight: '600',
            color: theme.colors.text,
            marginBottom: theme.spacing.md,
          }}>
            Verification Process
          </Text>

          <Text style={{
            fontSize: theme.fontSize.sm,
            color: theme.colors.textSecondary,
            lineHeight: 20,
          }}>
            1. Upload your payment proof image{'\n'}
            2. Our team will review the submission{'\n'}
            3. Verification typically takes 1-2 business days{'\n'}
            4. You'll be notified of the verification status{'\n'}
            5. Once verified, your order will proceed
          </Text>
        </Card>
      </ScrollView>
    </View>
  );
}
