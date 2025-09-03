import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Alert, RefreshControl } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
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
  proof_image_blob?: string;
  created_at: string;
  verification_timestamp?: string;
}

export default function PaymentStatusScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const transactionId = params.transactionId as string;
  
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (transactionId) {
      loadTransaction();
    }
  }, [transactionId]);

  const loadTransaction = async () => {
    try {
      const response = await ApiService.getTransactions();
      if (response.success && response.data) {
        const foundTransaction = response.data.find((t: Transaction) => t.id.toString() === transactionId);
        if (foundTransaction) {
          setTransaction(foundTransaction);
        } else {
          Alert.alert('Error', 'Transaction not found');
          router.back();
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load transaction details');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTransaction();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return theme.colors.warning;
      case 'verified':
        return theme.colors.success;
      case 'rejected':
        return theme.colors.error;
      default:
        return theme.colors.textSecondary;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return '⏳';
      case 'verified':
        return '✅';
      case 'rejected':
        return '❌';
      default:
        return '📄';
    }
  };

  const handleUploadProof = () => {
    if (!transaction) return;
    
    router.push({
      pathname: '/transactions/upload-proof',
      params: {
        transaction: JSON.stringify(transaction)
      }
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return <LoadingSpinner text="Loading transaction details..." />;
  }

  if (!transaction) {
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
          Transaction not found
        </Text>
        <Button
          title="Go Back"
          onPress={() => router.back()}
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
          Payment Status
        </Text>
        <Text style={{
          fontSize: theme.fontSize.md,
          color: theme.colors.white,
          opacity: 0.9,
        }}>
          Transaction #{transaction.id}
        </Text>
      </View>

      <ScrollView 
        style={{ flex: 1 }} 
        contentContainerStyle={{ padding: theme.spacing.lg }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Status Card */}
        <Card style={{ marginBottom: theme.spacing.lg }}>
          <View style={{
            alignItems: 'center',
            paddingVertical: theme.spacing.lg,
          }}>
            <Text style={{
              fontSize: 48,
              marginBottom: theme.spacing.md,
            }}>
              {getStatusIcon(transaction.payment_status)}
            </Text>
            
            <View style={{
              backgroundColor: getStatusColor(transaction.payment_status),
              paddingHorizontal: theme.spacing.lg,
              paddingVertical: theme.spacing.sm,
              borderRadius: theme.borderRadius.md,
              marginBottom: theme.spacing.md,
            }}>
              <Text style={{
                fontSize: theme.fontSize.md,
                color: theme.colors.white,
                fontWeight: '600',
                textTransform: 'uppercase',
              }}>
                {transaction.payment_status}
              </Text>
            </View>

            <Text style={{
              fontSize: theme.fontSize.lg,
              fontWeight: 'bold',
              color: theme.colors.primary,
              marginBottom: theme.spacing.sm,
            }}>
              {transaction.amount} ETB
            </Text>

            <Text style={{
              fontSize: theme.fontSize.sm,
              color: theme.colors.textSecondary,
              textAlign: 'center',
            }}>
              {transaction.order_type.charAt(0).toUpperCase() + transaction.order_type.slice(1)} Order #{transaction.order_id}
            </Text>
          </View>
        </Card>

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

          <View style={{ marginBottom: theme.spacing.md }}>
            <Text style={{
              fontSize: theme.fontSize.sm,
              color: theme.colors.textSecondary,
              marginBottom: theme.spacing.xs,
            }}>
              Created
            </Text>
            <Text style={{
              fontSize: theme.fontSize.md,
              color: theme.colors.text,
              fontWeight: '500',
            }}>
              {formatDate(transaction.created_at)}
            </Text>
          </View>

          {transaction.verification_timestamp && (
            <View style={{ marginBottom: theme.spacing.md }}>
              <Text style={{
                fontSize: theme.fontSize.sm,
                color: theme.colors.textSecondary,
                marginBottom: theme.spacing.xs,
              }}>
                {transaction.payment_status === 'verified' ? 'Verified' : 'Last Updated'}
              </Text>
              <Text style={{
                fontSize: theme.fontSize.md,
                color: theme.colors.text,
                fontWeight: '500',
              }}>
                {formatDate(transaction.verification_timestamp)}
              </Text>
            </View>
          )}

          <View>
            <Text style={{
              fontSize: theme.fontSize.sm,
              color: theme.colors.textSecondary,
              marginBottom: theme.spacing.xs,
            }}>
              Payment Proof
            </Text>
            <Text style={{
              fontSize: theme.fontSize.md,
              color: theme.colors.text,
              fontWeight: '500',
            }}>
              {transaction.proof_image_blob ? 'Uploaded' : 'Not uploaded'}
            </Text>
          </View>
        </Card>

        {/* Status-specific Information */}
        {transaction.payment_status === 'pending' && !transaction.proof_image_blob && (
          <Card style={{ marginBottom: theme.spacing.lg }}>
            <View style={{
              backgroundColor: theme.colors.warning + '20',
              padding: theme.spacing.md,
              borderRadius: theme.borderRadius.md,
              marginBottom: theme.spacing.md,
            }}>
              <Text style={{
                fontSize: theme.fontSize.sm,
                color: theme.colors.warning,
                fontWeight: '500',
                marginBottom: theme.spacing.xs,
              }}>
                ⚠️ Action Required
              </Text>
              <Text style={{
                fontSize: theme.fontSize.sm,
                color: theme.colors.textSecondary,
              }}>
                Please upload your payment proof to proceed with verification.
              </Text>
            </View>
            
            <Button
              title="Upload Payment Proof"
              onPress={handleUploadProof}
            />
          </Card>
        )}

        {transaction.payment_status === 'pending' && transaction.proof_image_blob && (
          <Card style={{ marginBottom: theme.spacing.lg }}>
            <View style={{
              backgroundColor: theme.colors.primary + '20',
              padding: theme.spacing.md,
              borderRadius: theme.borderRadius.md,
            }}>
              <Text style={{
                fontSize: theme.fontSize.sm,
                color: theme.colors.primary,
                fontWeight: '500',
                marginBottom: theme.spacing.xs,
              }}>
                ⏳ Under Review
              </Text>
              <Text style={{
                fontSize: theme.fontSize.sm,
                color: theme.colors.textSecondary,
              }}>
                Your payment proof has been submitted and is being reviewed by our team. This typically takes 1-2 business days.
              </Text>
            </View>
          </Card>
        )}

        {transaction.payment_status === 'verified' && (
          <Card style={{ marginBottom: theme.spacing.lg }}>
            <View style={{
              backgroundColor: theme.colors.success + '20',
              padding: theme.spacing.md,
              borderRadius: theme.borderRadius.md,
            }}>
              <Text style={{
                fontSize: theme.fontSize.sm,
                color: theme.colors.success,
                fontWeight: '500',
                marginBottom: theme.spacing.xs,
              }}>
                ✅ Payment Verified
              </Text>
              <Text style={{
                fontSize: theme.fontSize.sm,
                color: theme.colors.textSecondary,
              }}>
                Your payment has been successfully verified. Your order will now proceed to the next stage.
              </Text>
            </View>
          </Card>
        )}

        {transaction.payment_status === 'rejected' && (
          <Card style={{ marginBottom: theme.spacing.lg }}>
            <View style={{
              backgroundColor: theme.colors.error + '20',
              padding: theme.spacing.md,
              borderRadius: theme.borderRadius.md,
              marginBottom: theme.spacing.md,
            }}>
              <Text style={{
                fontSize: theme.fontSize.sm,
                color: theme.colors.error,
                fontWeight: '500',
                marginBottom: theme.spacing.xs,
              }}>
                ❌ Payment Proof Rejected
              </Text>
              <Text style={{
                fontSize: theme.fontSize.sm,
                color: theme.colors.textSecondary,
              }}>
                Your payment proof was rejected. Please upload a clearer image or contact support for assistance.
              </Text>
            </View>
            
            <Button
              title="Upload New Proof"
              onPress={handleUploadProof}
            />
          </Card>
        )}

        {/* Actions */}
        <View style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          gap: theme.spacing.md,
        }}>
          <Button
            title="Back to Transactions"
            onPress={() => router.push('/transactions/list')}
            variant="outline"
            style={{ flex: 1 }}
          />
          
          <Button
            title="View Order"
            onPress={() => router.push('/product/orders')}
            style={{ flex: 1 }}
          />
        </View>
      </ScrollView>
    </View>
  );
}
