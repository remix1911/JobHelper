import { useState, useEffect } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Table,
  Tag,
  Button,
  Upload,
  message,
  Empty,
  Tabs,
  Badge
} from 'antd';
import { 
  UploadOutlined, 
  FileTextOutlined,
  DownloadOutlined
} from '@ant-design/icons';
import { deliveryAPI, jobAPI } from '../services/api';
import { Job, DeliveryLog, Resume } from '../types';

const { TabPane } = Tabs;

export const Tracking = () => {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [logs, setLogs] = useState<DeliveryLog[]>([]);
  const [jobsByStatus, setJobsByStatus] = useState<{ [key: string]: Job[] }>({
    pending: [],
    delivered: [],
    read: [],
    unread: [],
    interview: [],
    offer: [],
    rejected: []
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [resumesRes, logsRes, jobsRes] = await Promise.all([
        deliveryAPI.resumes(),
        deliveryAPI.logs(),
        jobAPI.list({ limit: 1000 })
      ]);
      
      setResumes(resumesRes.data || []);
      setLogs(logsRes.data || []);
      
      // 处理不同的API返回结构
      const jobsData = jobsRes.data;
      const jobs = Array.isArray(jobsData) ? jobsData : (jobsData?.data || []);
      
      const grouped: { [key: string]: Job[] } = {
        pending: [],
        delivered: [],
        read: [],
        unread: [],
        interview: [],
        offer: [],
        rejected: []
      };
      
      (jobs || []).forEach((job: Job) => {
        if (job.status in grouped) {
          grouped[job.status].push(job);
        }
      });
      
      setJobsByStatus(grouped);
    } catch (error) {
      console.error('获取数据失败:', error);
      message.error('获取数据失败，请检查后端服务是否正常');
    }
  };

  const handleUploadResume = async (file: File) => {
    try {
      await deliveryAPI.upload(file);
      message.success('上传成功');
      await fetchData();
    } catch (error) {
      message.error('上传失败');
    }
    return false;
  };

  const handleDeleteResume = async (id: number) => {
    try {
      await deliveryAPI.deleteResume(id);
      message.success('删除成功');
      await fetchData();
    } catch (error) {
      message.error('删除失败');
    }
  };

  const handleExport = async () => {
    try {
      const response = await jobAPI.export({});
      const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'jobs.xlsx';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      message.success('导出成功');
    } catch (error) {
      message.error('导出失败');
    }
  };

  const jobColumns = [
    {
      title: '职位名称',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
      render: (title: string, record: Job) => (
        <a 
          href={record.url} 
          target="_blank" 
          rel="noopener noreferrer"
          style={{ color: '#1890ff', cursor: 'pointer' }}
        >
          {title}
          <span style={{ marginLeft: 4 }}>↗</span>
        </a>
      )
    },
    {
      title: '公司',
      dataIndex: 'company',
      key: 'company',
      ellipsis: true
    },
    {
      title: '薪资',
      dataIndex: 'salary',
      key: 'salary'
    },
    {
      title: '地点',
      dataIndex: 'location',
      key: 'location'
    },
    {
      title: '平台',
      dataIndex: 'platform',
      key: 'platform',
      render: (platform: string) => {
        const platformMap: { [key: string]: string } = {
          'boss': 'Boss直聘',
          'zhaopin': '智联招聘',
          '51job': '前程无忧'
        };
        return <Tag color="blue">{platformMap[platform] || platform}</Tag>;
      }
    },
    {
      title: '匹配度',
      dataIndex: 'match_score',
      key: 'match_score',
      render: (score: number) => {
        const color = score >= 70 ? 'green' : score >= 40 ? 'orange' : 'red';
        return <Tag color={color}>{score}%</Tag>;
      }
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (time: string) => {
        return new Date(time).toLocaleString();
      }
    }
  ];

  const logColumns = [
    {
      title: '岗位ID',
      dataIndex: 'job_id',
      key: 'job_id'
    },
    {
      title: '简历ID',
      dataIndex: 'resume_id',
      key: 'resume_id'
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const color = status === 'success' ? 'green' : status === 'failed' ? 'red' : 'orange';
        const label = status === 'success' ? '成功' : status === 'failed' ? '失败' : '异常';
        return <Tag color={color}>{label}</Tag>;
      }
    },
    {
      title: '结果',
      dataIndex: 'message',
      key: 'message',
      ellipsis: true
    },
    {
      title: '话术',
      dataIndex: 'greeting',
      key: 'greeting',
      ellipsis: true
    },
    {
      title: '投递时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (time: string) => {
        return new Date(time).toLocaleString();
      }
    }
  ];

  const statusConfig: { [key: string]: { label: string; color: string } } = {
    pending: { label: '待投递', color: 'orange' },
    delivered: { label: '已投递', color: 'blue' },
    read: { label: '已读', color: 'cyan' },
    unread: { label: '未读', color: 'gray' },
    interview: { label: '面试中', color: 'purple' },
    offer: { label: '已发Offer', color: 'green' },
    rejected: { label: '已拒绝', color: 'red' }
  };

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>投递追踪</h2>
      
      <Card title="📌 投递说明" style={{ marginBottom: 24, borderColor: '#1890ff', borderWidth: 1 }}>
        <div style={{ color: '#666', lineHeight: 1.8 }}>
          <p><strong>📝 简历说明：</strong>系统会使用你在招聘网站上上传的简历进行投递。</p>
          <p><strong>🔐 登录要求：</strong>首次投递前，请确保在弹出的浏览器窗口中登录了招聘网站账号。</p>
          <p><strong>⚙️ 默认简历：</strong>请在招聘网站上设置好默认简历，投递时会自动使用。</p>
          <p><strong>💬 自动话术：</strong>系统会自动生成打招呼消息发送给HR。</p>
        </div>
      </Card>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={12}>
          <Card title="简历管理" style={{ height: '100%' }}>
            <Upload
              accept=".pdf,.docx,.doc,.png,.jpg,.jpeg"
              beforeUpload={handleUploadResume}
              showUploadList={false}
            >
              <Button icon={<UploadOutlined />}>上传简历</Button>
            </Upload>
            
            {(resumes || []).length > 0 && (
              <div style={{ marginTop: 16 }}>
                {resumes.map((resume) => (
                  <div 
                    key={resume.id} 
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between',
                      padding: 12,
                      border: '1px solid #e8e8e8',
                      borderRadius: 8,
                      marginBottom: 8
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <FileTextOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                      <span>{resume.filename}</span>
                    </div>
                    <Button 
                      size="small" 
                      danger 
                      onClick={() => handleDeleteResume(resume.id)}
                    >
                      删除
                    </Button>
                  </div>
                ))}
              </div>
            )}
            
            {resumes.length === 0 && (
              <Empty description="暂无简历" />
            )}
          </Card>
        </Col>
        <Col span={12}>
          <Card title="投递统计" style={{ height: '100%' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
              {Object.entries(statusConfig).map(([key, config]) => (
                <div key={key} style={{ textAlign: 'center', padding: 16, border: `1px solid ${config.color}`, borderRadius: 8 }}>
                  <div style={{ fontSize: 24, fontWeight: 'bold', color: config.color }}>
                    {jobsByStatus[key]?.length || 0}
                  </div>
                  <div style={{ color: '#666', fontSize: 12 }}>{config.label}</div>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>

      <Card 
        title="追踪看板" 
        extra={
          <Button icon={<DownloadOutlined />} onClick={handleExport}>
            导出数据
          </Button>
        }
      >
        <Tabs type="card">
          {Object.entries(statusConfig).map(([key, config]) => (
            <TabPane 
              key={key} 
              tab={
                <Badge 
                  count={jobsByStatus[key]?.length || 0} 
                  color={config.color}
                >
                  {config.label}
                </Badge>
              }
            >
              {jobsByStatus[key]?.length > 0 ? (
                <Table
                  columns={jobColumns}
                  dataSource={jobsByStatus[key]}
                  rowKey="id"
                  pagination={{ pageSize: 10 }}
                  scroll={{ x: 800 }}
                />
              ) : (
                <Empty description="暂无数据" />
              )}
            </TabPane>
          ))}
        </Tabs>
      </Card>

      <Card title="投递日志" style={{ marginTop: 24 }}>
        {logs.length > 0 ? (
          <Table
            columns={logColumns}
            dataSource={logs}
            rowKey="id"
            pagination={{ pageSize: 20 }}
            scroll={{ x: 1000 }}
          />
        ) : (
          <Empty description="暂无投递记录" />
        )}
      </Card>
    </div>
  );
};