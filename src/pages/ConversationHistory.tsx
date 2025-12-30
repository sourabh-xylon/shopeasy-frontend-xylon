import React, { useState, useEffect } from 'react';
import { Table, Input, Button, Modal, Timeline, Tag, Card, Avatar, Pagination, message } from 'antd';
import { SearchOutlined, DownloadOutlined, EyeOutlined, UserOutlined } from '@ant-design/icons';
import { useTenantId } from '../hooks/useTenantId';

const { Search } = Input;

interface ConversationData {
  session_id: string;
  customer_name: string;
  topic: string;
  status: 'Completed' | 'Dropped Off';
  date_time: string;
  duration: string;
  message_count: number;
}

interface ConversationMessage {
  message: string;
  type: 'user' | 'assistant';
  timestamp: string;
  intent: string | null;
  order: number;
}

interface ConversationDetails {
  customer_name: string;
  customer_email: string;
  session_id: string;
  topic: string;
  duration: string;
  message_count: number;
  conversation_transcript: string; // CHANGED: Single string instead of array
}

interface PaginationInfo {
  current_page: number;
  total_pages: number;
  total_count: number;
  limit: number;
  has_next: boolean;
  has_previous: boolean;
}

interface ApiResponse {
  conversations: ConversationData[];
  pagination: PaginationInfo;
}

interface ExportResponse {
  filename: string;
  data: any[];
  total_records: number;
}

const ConversationHistory: React.FC = () => {
  const tenantId = useTenantId();
  
  const [data, setData] = useState<ConversationData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedConversation, setSelectedConversation] = useState<ConversationDetails | null>(null);
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (tenantId) {
      fetchData(currentPage, searchQuery);
    }
  }, [currentPage, tenantId]);

  const fetchData = async (page: number = 1, search: string = ''): Promise<void> => {
    if (!tenantId) {
      setError('Tenant ID is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const searchParam = search ? `&search=${encodeURIComponent(search)}` : '';
      const url = `https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/conversation_history/get_all/${tenantId}?page=${page}${searchParam}`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result: ApiResponse = await response.json();
      
      setData(result.conversations || []);
      setTotalCount(result.pagination?.total_count || 0);
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch conversations';
      setError(errorMessage);
      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page: number): void => {
    setCurrentPage(page);
  };

  const handleSearch = (value: string): void => {
    setSearchQuery(value);
    setCurrentPage(1);
    fetchData(1, value);
  };

  const showDetails = async (sessionId: string): Promise<void> => {
    if (!tenantId) return;

    try {
      const response = await fetch(`https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/conversation_history/get_session_info/${tenantId}/${sessionId}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result: ConversationDetails = await response.json();
      setSelectedConversation(result);
      setModalVisible(true);
    } catch (error) {
      console.error('Error fetching conversation details:', error);
      message.error('Failed to fetch conversation details');
    }
  };

  const exportData = async (): Promise<void> => {
    if (!tenantId) return;

    try {
      const response = await fetch(`https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws/conversation_history/export/${tenantId}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result: ExportResponse = await response.json();
      
      if (result.data && result.data.length > 0) {
        const headers = Object.keys(result.data[0]);
        const csvContent = [
          headers.join(','),
          ...result.data.map(row => 
            headers.map(header => `"${(row[header] || '').toString().replace(/"/g, '""')}"`).join(',')
          )
        ].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = result.filename || 'conversations.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        message.success(`Exported ${result.total_records} conversations`);
      } else {
        message.warning('No data to export');
      }
    } catch (error) {
      console.error('Error exporting conversations:', error);
      message.error('Failed to export conversations');
    }
  };

  const getStatusColor = (status: string): string => {
    return status === 'Completed' ? 'green' : 'red';
  };

  const columns = [
    {
      title: 'Customer',
      dataIndex: 'customer_name',
      key: 'customer_name',
      render: (name: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Avatar size="small" icon={<UserOutlined />} style={{ backgroundColor: '#1890ff' }} />
          <span>{name}</span>
        </div>
      ),
    },
    {
      title: 'Topic',
      dataIndex: 'topic',
      key: 'topic',
      ellipsis: true,
      render: (topic: string) => (
        <span title={topic}>{topic}</span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => <Tag color={getStatusColor(status)}>{status}</Tag>,
    },
    {
      title: 'Date & Time',
      dataIndex: 'date_time',
      key: 'date_time',
      width: 140,
    },
    {
      title: 'Duration',
      dataIndex: 'duration',
      key: 'duration',
      width: 80,
    },
    {
      title: 'Messages',
      dataIndex: 'message_count',
      key: 'message_count',
      width: 90,
      align: 'center' as const,
    },
    {
      title: 'Action',
      key: 'action',
      width: 120,
      render: (_: any, record: ConversationData) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => showDetails(record.session_id)}
        >
          View Details
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6 p-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Conversation History</h1>
          <p className="text-gray-600 mt-1">Browse and search through past conversations</p>
        </div>
        <Button 
          type="primary" 
          icon={<DownloadOutlined />} 
          onClick={exportData}
          loading={loading}
          disabled={!tenantId}
          className="bg-blue-600 hover:bg-blue-700"
        >
          Export Conversations
        </Button>
      </div>

      {/* Status Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
          <strong>Error:</strong> {error}
        </div>
      )}
      
      {!tenantId && (
        <div className="bg-amber-50 border border-amber-200 text-amber-700 px-4 py-3 rounded-md">
          Tenant ID missing. Complete onboarding to view conversation history.
        </div>
      )}

      {/* Main Content */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        {/* Search Bar */}
        <div className="mb-6">
          <Search
            placeholder="Search by customer name..."
            allowClear
            onSearch={handleSearch}
            style={{ width: 300 }}
            loading={loading}
            disabled={!tenantId}
          />
        </div>

        {/* Table */}
        <Table
          columns={columns}
          dataSource={data}
          rowKey="session_id"
          loading={loading}
          pagination={false}
          scroll={{ x: 800 }}
          size="middle"
        />

        {/* Pagination */}
        {totalCount > 0 && (
          <div className="mt-6 flex justify-center">
            <Pagination
              current={currentPage}
              total={totalCount}
              pageSize={10}
              onChange={handlePageChange}
              showSizeChanger={false}
              showQuickJumper
              showTotal={(total: number, range: [number, number]) => 
                `${range[0]}-${range[1]} of ${total} conversations`
              }
            />
          </div>
        )}

        {/* Empty State */}
        {!loading && data.length === 0 && !error && tenantId && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <SearchOutlined style={{ fontSize: 48 }} />
            </div>
            <p className="text-gray-500 text-lg mb-2">
              {searchQuery ? `No conversations found for "${searchQuery}"` : 'No conversations found'}
            </p>
            <p className="text-gray-400 text-sm">
              Conversations will appear here once customers start interacting with your AI Product Expert
            </p>
          </div>
        )}

        {/* Conversation Details Modal */}
        <Modal
          title="Conversation Details"
          open={modalVisible}
          onCancel={() => setModalVisible(false)}
          footer={null}
          width={900}
          destroyOnClose
        >
          {selectedConversation && (
            <div>
              {/* Customer Info Card */}
              <Card size="small" className="mb-4" style={{ backgroundColor: '#f8fafc' }}>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-gray-500 text-sm">Customer:</span>
                    <div className="font-medium text-gray-900">{selectedConversation.customer_name}</div>
                  </div>
                  <div>
                    <span className="text-gray-500 text-sm">Email:</span>
                    <div className="font-medium text-gray-900">
                      {selectedConversation.customer_email || 'Not provided'}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-500 text-sm">Duration:</span>
                    <div className="font-medium text-gray-900">{selectedConversation.duration}</div>
                  </div>
                  <div>
                    <span className="text-gray-500 text-sm">Messages:</span>
                    <div className="font-medium text-gray-900">{selectedConversation.message_count}</div>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <span className="text-gray-500 text-sm">Topic:</span>
                  <div className="font-medium text-gray-900 mt-1">{selectedConversation.topic}</div>
                </div>
              </Card>

              <div>
                <h4 className="font-medium text-gray-900 mb-4">Conversation Transcript</h4>
                <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
                  <pre className="whitespace-pre-wrap font-mono text-sm text-gray-800 leading-relaxed">
                    {selectedConversation.conversation_transcript}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </div>
  );
};

export default ConversationHistory;
