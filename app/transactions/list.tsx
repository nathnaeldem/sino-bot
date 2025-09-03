import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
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

export default function TransactionsScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    setIsLoading(true);
    try {
      const response = await ApiService.getTransactions();
      if (response.success && response.data) {
        setTransactions(response.data);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load transactions');
    } finally {
      setIsLoading(false);
    }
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

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Pending Verification';
      case 'verified':
        return 'Verified';
      case 'rejected':
        return 'Rejected';
      default:
        return status;
    }
  };

  const handleUploadProof = (transaction: Transaction) => {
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
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return <LoadingSpinner text="Loading transactions..." />;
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
          Transactions
        </Text>
        <Text style={{
          fontSize: theme.fontSize.md,
          color: theme.colors.white,
          opacity: 0.9,
        }}>
          Track your payment history and status
        </Text>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: theme.spacing.lg }}>
        {transactions.length === 0 ? (
          <Card>
            <Text style={{
              fontSize: theme.fontSize.md,
              color: theme.colors.textSecondary,
              textAlign: 'center',
              padding: theme.spacing.lg,
            }}>
              No transactions found
            </Text>
          </Card>
        ) : (
          transactions.map((transaction) => (
            <Card key={transaction.id} style={{ marginBottom: theme.spacing.md }}>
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
                    Transaction #{transaction.id}
                  </Text>
                  <Text style={{
                    fontSize: theme.fontSize.sm,
                    color: theme.colors.textSecondary,
                    textTransform: 'capitalize',
                  }}>
                    {transaction.order_type} Order #{transaction.order_id}
                  </Text>
                </View>
                <View style={{
                  backgroundColor: getStatusColor(transaction.payment_status),
                  paddingHorizontal: theme.spacing.sm,
                  paddingVertical: theme.spacing.xs,
                  borderRadius: theme.borderRadius.sm,
                }}>
                  <Text style={{
                    fontSize: theme.fontSize.xs,
                    color: theme.colors.white,
                    fontWeight: '600',
                  }}>
                    {getStatusText(transaction.payment_status).toUpperCase()}
                  </Text>
                </View>
              </View>

              <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: theme.spacing.sm,
              }}>
                <Text style={{
                  fontSize: theme.fontSize.lg,
                  fontWeight: 'bold',
                  color: theme.colors.primary,
                }}>
                  {transaction.amount} ETB
                </Text>
                
                <Text style={{
                  fontSize: theme.fontSize.sm,
                  color: theme.colors.textSecondary,
                }}>
                  {formatDate(transaction.created_at)}
                </Text>
              </View>

              {transaction.verification_timestamp && (
                <Text style={{
                  fontSize: theme.fontSize.sm,
                  color: theme.colors.textSecondary,
                  marginBottom: theme.spacing.sm,
                }}>
                  Verified: {formatDate(transaction.verification_timestamp)}
                </Text>
              )}

              {/* Action Buttons */}
              <View style={{ marginTop: theme.spacing.sm }}>
                {transaction.payment_status === 'pending' && !transaction.proof_image_blob && (
                  <Button
                    title="Upload Payment Proof"
                    onPress={() => handleUploadProof(transaction)}
                    size="small"
                  />
                )}
                
                {transaction.payment_status === 'pending' && transaction.proof_image_blob && (
                  <View style={{
                    backgroundColor: theme.colors.primary + '20',
                    padding: theme.spacing.sm,
                    borderRadius: theme.borderRadius.sm,
                  }}>
                    <Text style={{
                      fontSize: theme.fontSize.sm,
                      color: theme.colors.primary,
                      fontWeight: '500',
                      textAlign: 'center',
                    }}>
                      ⏳ Payment proof submitted - Under review
                    </Text>
                  </View>
                )}

                {transaction.payment_status === 'verified' && (
                  <View style={{
                    backgroundColor: theme.colors.success + '20',
                    padding: theme.spacing.sm,
                    borderRadius: theme.borderRadius.sm,
                  }}>
                    <Text style={{
                      fontSize: theme.fontSize.sm,
                      color: theme.colors.success,
                      fontWeight: '500',
                      textAlign: 'center',
                    }}>
                      ✅ Payment verified successfully
                    </Text>
                  </View>
                )}

                {transaction.payment_status === 'rejected' && (
                  <View style={{
                    backgroundColor: theme.colors.error + '20',
                    padding: theme.spacing.sm,
                    borderRadius: theme.borderRadius.sm,
                    marginBottom: theme.spacing.sm,
                  }}>
                    <Text style={{
                      fontSize: theme.fontSize.sm,
                      color: theme.colors.error,
                      fontWeight: '500',
                      textAlign: 'center',
                      marginBottom: theme.spacing.xs,
                    }}>
                      ❌ Payment proof rejected
                    </Text>
                    <Button
                      title="Upload New Proof"
                      onPress={() => handleUploadProof(transaction)}
                      size="small"
                      variant="outline"
                    />
                  </View>
                )}
              </View>
            </Card>
          ))
        )}
      </ScrollView>
    </View>
  );
}
