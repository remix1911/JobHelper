import { useState, useEffect } from 'react';
import { 
  Card, 
  Form, 
  Input, 
  Button, 
  Table,
  Tag,
  Space,
  message,
  Modal,
  Select,
  Upload,
  Checkbox,
  Badge
} from 'antd';
import { 
  MailOutlined, 
  SendOutlined,
  UploadOutlined,
  CheckCircleOutlined,
  ScanOutlined,
  RocketOutlined,
  PlusOutlined,
  SettingOutlined,
  CheckOutlined,
  FileTextOutlined
} from '@ant-design/icons';
const { TextArea } = Input;
import { companyAPI, jobAPI, emailAPI, deliveryAPI, discoveryAPI } from '../services/api';
import { Job, EmailConfig, Resume } from '../types';

const { Option } = Select;

export const CompanyCrawl = () => {
  const [form] = Form.useForm();
  const [emailForm] = Form.useForm();
  const [emailConfigForm] = Form.useForm();
  const [discoveryForm] = Form.useForm();
  const [isCrawling, setIsCrawling] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [emailConfig, setEmailConfig] = useState<EmailConfig | null>(() => {
    const saved = localStorage.getItem('emailConfig');
    return saved ? JSON.parse(saved) : null;
  });
  const [showEmailConfig, setShowEmailConfig] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);
  const [selectedJobs, setSelectedJobs] = useState<number[]>([]);
  const [emailVerified, setEmailVerified] = useState(false);
  const [industries, setIndustries] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'radar' | 'manual'>('radar');

  const fetchJobs = async () => {
    try {
      const res = await jobAPI.list({ limit: 100 });
      setJobs(res?.data?.data || []);
    } catch (error) {
      console.error('获取职位失败:', error);
      setJobs([]);
    }
  };

  const fetchResumes = async () => {
    try {
      const res = await deliveryAPI.resumes();
      setResumes(res || []);
    } catch (error) {
      console.error('获取简历列表失败:', error);
      setResumes([]);
    }
  };

  const fetchIndustries = async () => {
    try {
      const res = await discoveryAPI.industries();
      setIndustries(res?.data || []);
    } catch (error) {
      console.error('获取行业列表失败:', error);
      setIndustries([]);
    }
  };

  const verifyEmail = async () => {
    try {
      const res = await emailAPI.verify();
      setEmailVerified(res?.data?.success || false);
      if (res?.data?.success) {
        message.success('邮件配置已验证');
      }
    } catch (error: any) {
      setEmailVerified(false);
      if (error.response?.status !== 400) {
        console.error('邮箱验证失败:', error);
      }
    }
  };

  useEffect(() => {
    fetchJobs();
    fetchResumes();
    verifyEmail();
    fetchIndustries();
  }, []);

  const handleCrawl = async () => {
    const values = form.getFieldsValue();
    const urls = values.urls?.split('\n').filter((url: string) => url.trim());
    
    if (!urls || urls.length === 0) {
      message.error('请输入至少一个公司招聘页面URL');
      return;
    }

    setIsCrawling(true);
    try {
      const res = await companyAPI.crawl(urls);
      message.success(res.data.message);
      await fetchJobs();
    } catch (error: any) {
      message.error(error.response?.data?.error || '爬取失败');
    } finally {
      setIsCrawling(false);
    }
  };

  const handleDiscover = async () => {
    const values = discoveryForm.getFieldsValue();
    const keywords = values.keywords?.split(',').map((k: string) => k.trim()).filter((k: string) => k);
    const selectedIndustries = values.industries;
    
    setIsDiscovering(true);
    try {
      const res = await discoveryAPI.discover({
        keywords: keywords || undefined,
        industries: selectedIndustries || undefined
      });
      message.success(`发现完成！共发现 ${res.discovered} 个职位，已保存 ${res.saved} 个`);
      await fetchJobs();
    } catch (error: any) {
      message.error(error.response?.data?.error || error.message || '发现失败');
    } finally {
      setIsDiscovering(false);
    }
  };

  const handleConfigureEmail = async () => {
    const values = emailConfigForm.getFieldsValue() as EmailConfig;
    
    if (!values.service || !values.auth?.user || !values.auth?.pass) {
      message.error('请填写完整的邮件配置');
      return;
    }

    try {
      const res = await emailAPI.configure(values);
      message.success(res.message);
      setEmailConfig(values);
      localStorage.setItem('emailConfig', JSON.stringify(values));
      setEmailVerified(true);
      setShowEmailConfig(false);
    } catch (error: any) {
      message.error(error.response?.data?.error || error.message || '配置失败');
    }
  };

  const handleBatchSend = async () => {
    const values = emailForm.getFieldsValue();
    
    if (selectedJobs.length === 0) {
      message.error('请选择要投递的职位');
      return;
    }

    if (!values.resumeId) {
      message.error('请选择简历');
      return;
    }

    setIsSending(true);
    try {
      const res = await emailAPI.batchSend({
        jobIds: selectedJobs,
        subject: values.subject || '应聘-{职位}',
        body: values.body || '您好，我应聘贵公司的{职位}岗位。附件是我的简历，期待您的回复。',
        resumeId: values.resumeId
      });
      
      message.success(res.data.message);
      setSelectedJobs([]);
      setShowSendModal(false);
      await fetchJobs();
    } catch (error: any) {
      message.error(error.response?.data?.error || '投递失败');
    } finally {
      setIsSending(false);
    }
  };

  const handleUploadResume = async (file: File) => {
    try {
      await deliveryAPI.upload(file);
      message.success('简历上传成功');
      await fetchResumes();
    } catch (error: any) {
      message.error(error.response?.data?.error || '上传失败');
    }
  };

  const handleDeleteResume = async (id: number) => {
    try {
      await deliveryAPI.deleteResume(id);
      message.success('简历已删除');
      await fetchResumes();
    } catch (error: any) {
      message.error('删除失败');
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedJobs(jobs.filter(j => j.email).map(j => j.id));
    } else {
      setSelectedJobs([]);
    }
  };

  const handleSelectJob = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedJobs([...(selectedJobs || []), id]);
    } else {
      setSelectedJobs((selectedJobs || []).filter(i => i !== id));
    }
  };

  const columns = [
    {
      title: (
        <Checkbox 
          checked={(selectedJobs || []).length === (jobs || []).filter(j => j.email).length && (jobs || []).filter(j => j.email).length > 0}
          onChange={(e) => handleSelectAll(e.target.checked)}
        />
      ),
      key: 'id',
      width: 50,
      render: (_text: any, record: Job) => (
        <Checkbox 
          checked={(selectedJobs || []).includes(record.id)}
          onChange={(e) => handleSelectJob(record.id, e.target.checked)}
          disabled={!record.email}
        />
      )
    },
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
      title: '地点',
      dataIndex: 'location',
      key: 'location'
    },
    {
      title: '投递邮箱',
      dataIndex: 'email',
      key: 'email',
      ellipsis: true,
      render: (email: string) => email ? (
        <Badge status="success" />
      ) : (
        <Badge status="error" />
      )
    },
    {
      title: '匹配度',
      dataIndex: 'match_score',
      key: 'match_score',
      render: (score: number) => {
        const color = score >= 70 ? 'green' : score >= 40 ? 'orange' : 'red';
        const level = score >= 70 ? '高' : score >= 40 ? '中' : '低';
        return (
          <Tag color={color}>
            {score}% ({level})
          </Tag>
        );
      }
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const statusMap: { [key: string]: { color: string; label: string } } = {
          'pending': { color: 'orange', label: '待投递' },
          'delivered': { color: 'green', label: '已投递' },
          'interview': { color: 'blue', label: '面试中' },
          'offer': { color: 'purple', label: '已发Offer' },
          'rejected': { color: 'red', label: '已拒绝' }
        };
        const item = statusMap[status] || { color: 'gray', label: status };
        return <Tag color={item.color}>{item.label}</Tag>;
      }
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: Job) => (
        <Space>
          {record.email && (
            <Button 
              size="small" 
              type="primary" 
              onClick={() => {
                emailForm.setFieldsValue({ resumeId: resumes[0]?.id });
                setShowSendModal(true);
              }}
              icon={<MailOutlined />}
              disabled={isSending}
            >
              投递
            </Button>
          )}
        </Space>
      )
    }
  ];

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ marginBottom: 8 }}>职位雷达</h2>
        <p style={{ color: '#666', fontSize: 14 }}>系统自动扫描公司官网招聘信息，获取真实邮箱地址进行投递</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
        <Card 
          hoverable
          style={{ 
            borderRadius: 12, 
            border: 'none',
            boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
          }}
        >
          <div style={{ color: '#fff' }}>
            <div style={{ fontSize: 28, fontWeight: 'bold', marginBottom: 4 }}>{jobs.length}</div>
            <div style={{ opacity: 0.8, fontSize: 13 }}>已发现职位</div>
          </div>
        </Card>
        <Card 
          hoverable
          style={{ 
            borderRadius: 12, 
            border: 'none',
            boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
            background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)'
          }}
        >
          <div style={{ color: '#fff' }}>
            <div style={{ fontSize: 28, fontWeight: 'bold', marginBottom: 4 }}>{jobs.filter(j => j.email).length}</div>
            <div style={{ opacity: 0.8, fontSize: 13 }}>含邮箱职位</div>
          </div>
        </Card>
        <Card 
          hoverable
          style={{ 
            borderRadius: 12, 
            border: 'none',
            boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
            background: emailVerified ? 'linear-gradient(135deg, #56ab2f 0%, #a8e063 100%)' : 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
          }}
        >
          <div style={{ color: '#fff' }}>
            <div style={{ fontSize: 28, fontWeight: 'bold', marginBottom: 4 }}>
              {emailVerified ? <CheckCircleOutlined /> : <SettingOutlined />}
            </div>
            <div style={{ opacity: 0.8, fontSize: 13 }}>{emailVerified ? '邮箱已配置' : '邮箱未配置'}</div>
          </div>
        </Card>
      </div>

      <Card 
        style={{ 
          marginBottom: 24, 
          borderRadius: 12, 
          border: 'none',
          boxShadow: '0 2px 12px rgba(0,0,0,0.08)'
        }}
      >
        <div style={{ display: 'flex', gap: 8, marginBottom: 16, borderBottom: '1px solid #f0f0f0', paddingBottom: 12 }}>
          <Button
            type={activeTab === 'radar' ? 'primary' : 'default'}
            onClick={() => setActiveTab('radar')}
            icon={<ScanOutlined />}
          >
            智能雷达
          </Button>
          <Button
            type={activeTab === 'manual' ? 'primary' : 'default'}
            onClick={() => setActiveTab('manual')}
            icon={<PlusOutlined />}
          >
            手动添加
          </Button>
        </div>

        {activeTab === 'radar' ? (
          <Form form={discoveryForm} layout="vertical" initialValues={{ industries: [] }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Form.Item label="职位关键词（逗号分隔）" name="keywords">
                <Input 
                  placeholder="例如：产品经理,UI设计,前端开发" 
                  style={{ borderRadius: 8 }}
                />
              </Form.Item>
              <Form.Item label="行业筛选（多选）" name="industries">
                <Select 
                  mode="multiple" 
                  placeholder="选择行业"
                  style={{ borderRadius: 8 }}
                >
                  {(industries || []).map(industry => (
                    <Option key={industry} value={industry}>{industry}</Option>
                  ))}
                </Select>
              </Form.Item>
            </div>
            <Button 
              type="primary" 
              onClick={handleDiscover} 
              disabled={isDiscovering}
              icon={<RocketOutlined />}
              style={{ width: '100%', height: 48, borderRadius: 8, fontSize: 15 }}
            >
              {isDiscovering ? (
                <span><ScanOutlined spin /> 雷达扫描中...</span>
              ) : (
                <span><ScanOutlined /> 启动职位雷达</span>
              )}
            </Button>
          </Form>
        ) : (
          <Form form={form} layout="vertical">
            <Form.Item label="公司招聘页面URL（每行一个）" name="urls">
              <TextArea 
                rows={4} 
                placeholder="输入公司官网招聘页面URL，每行一个"
                style={{ borderRadius: 8 }}
              />
            </Form.Item>
            <Button 
              type="primary" 
              onClick={handleCrawl} 
              disabled={isCrawling}
              icon={<PlusOutlined />}
              style={{ borderRadius: 8 }}
            >
              {isCrawling ? '爬取中...' : '添加并爬取'}
            </Button>
          </Form>
        )}
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16, marginBottom: 24 }}>
        <Card 
          title={
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckOutlined style={{ color: '#1890ff' }} />
              <span>邮箱配置</span>
            </div>
          }
          style={{ 
            borderRadius: 12, 
            border: 'none',
            boxShadow: '0 2px 12px rgba(0,0,0,0.08)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
            <span>邮件状态：</span>
            {emailVerified ? (
              <Tag color="green" style={{ marginLeft: 8 }}><CheckCircleOutlined /> 已配置</Tag>
            ) : (
              <Tag color="red" style={{ marginLeft: 8 }}>未配置</Tag>
            )}
          </div>
          <Button 
            type="primary" 
            onClick={() => setShowEmailConfig(true)}
            icon={<SettingOutlined />}
            style={{ width: '100%', borderRadius: 8 }}
          >
            {emailVerified ? '修改配置' : '配置邮箱'}
          </Button>
        </Card>

        <Card 
          title={
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileTextOutlined style={{ color: '#1890ff' }} />
              <span>我的简历</span>
              <Badge count={resumes.length} style={{ backgroundColor: '#1890ff' }} />
            </div>
          }
          style={{ 
            borderRadius: 12, 
            border: 'none',
            boxShadow: '0 2px 12px rgba(0,0,0,0.08)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
            <Upload
              accept=".pdf,.docx"
              beforeUpload={(file) => {
                handleUploadResume(file);
                return false;
              }}
              showUploadList={false}
            >
              <Button icon={<UploadOutlined />} style={{ borderRadius: 8 }}>上传简历</Button>
            </Upload>
            <span style={{ color: '#666', fontSize: 12 }}>支持 PDF、DOCX 格式</span>
          </div>
          
          {resumes.length > 0 ? (
            <div style={{ maxHeight: 150, overflowY: 'auto' }}>
              {resumes.map(resume => (
                <div 
                  key={resume.id}
                  style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px',
                    background: '#fafafa',
                    borderRadius: 8,
                    marginBottom: 8
                  }}
                >
                  <div>
                    <div style={{ fontSize: 14 }}>{resume.filename}</div>
                    <div style={{ fontSize: 12, color: '#999' }}>{resume.created_at}</div>
                  </div>
                  <Button 
                    size="small" 
                    danger 
                    onClick={() => handleDeleteResume(resume.id)}
                    style={{ borderRadius: 4 }}
                  >
                    删除
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', color: '#999', padding: 20 }}>
              <FileTextOutlined style={{ fontSize: 32, marginBottom: 8, color: '#d9d9d9' }} />
              <div>暂无简历，请上传</div>
            </div>
          )}
        </Card>
      </div>

      <Card 
        title="职位列表" 
        extra={
          selectedJobs.length > 0 && (
            <Button 
              type="primary" 
              onClick={() => setShowSendModal(true)}
              icon={<SendOutlined />}
              disabled={isSending}
              style={{ borderRadius: 8 }}
            >
              批量投递 ({selectedJobs.length})
            </Button>
          )
        }
        style={{ borderRadius: 12, border: 'none', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}
      >
        {jobs.length > 0 ? (
          <Table
            columns={columns}
            dataSource={jobs}
            rowKey="id"
            pagination={{ pageSize: 20 }}
            scroll={{ x: 1000 }}
          />
        ) : (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <ScanOutlined style={{ fontSize: 64, color: '#d9d9d9', marginBottom: 16 }} />
            <div style={{ color: '#999', fontSize: 16 }}>暂无职位数据</div>
            <div style={{ color: '#bbb', fontSize: 14, marginTop: 8 }}>点击上方"启动职位雷达"开始发现职位</div>
          </div>
        )}
      </Card>

      <Modal
        title="邮件配置"
        visible={showEmailConfig}
        onCancel={() => setShowEmailConfig(false)}
        footer={null}
        style={{ borderRadius: 12 }}
      >
        <Form form={emailConfigForm} layout="vertical" initialValues={emailConfig || undefined}>
          <Form.Item label="邮件服务" name="service">
            <Select placeholder="请选择邮件服务" style={{ borderRadius: 8 }}>
              <Option value="qq">QQ邮箱</Option>
              <Option value="163">网易邮箱</Option>
              <Option value="gmail">Gmail</Option>
              <Option value="outlook">Outlook</Option>
              <Option value="smtp">自定义SMTP</Option>
            </Select>
          </Form.Item>
          <Form.Item label="邮箱地址" name={['auth', 'user']}>
            <Input placeholder="your@email.com" style={{ borderRadius: 8 }} />
          </Form.Item>
          <Form.Item label="授权码/密码" name={['auth', 'pass']}>
            <Input.Password placeholder="SMTP授权码或密码" style={{ borderRadius: 8 }} />
          </Form.Item>
          <Form.Item label="SMTP服务器（自定义时填写）" name="host">
            <Input placeholder="smtp.example.com" style={{ borderRadius: 8 }} />
          </Form.Item>
          <Form.Item label="端口" name="port">
            <Input type="number" placeholder="465" style={{ borderRadius: 8 }} />
          </Form.Item>
          <Form.Item label="SSL加密" name="secure" valuePropName="checked">
            <Checkbox defaultChecked>启用SSL</Checkbox>
          </Form.Item>
          <Button 
            type="primary" 
            onClick={handleConfigureEmail} 
            style={{ marginTop: 16, width: '100%', borderRadius: 8 }}
          >
            保存配置并验证
          </Button>
        </Form>
      </Modal>

      <Modal
        title="邮件投递"
        open={showSendModal}
        onCancel={() => setShowSendModal(false)}
        footer={null}
        style={{ borderRadius: 12 }}
      >
        <Form form={emailForm} layout="vertical">
          <Form.Item label="选择简历" name="resumeId">
            <Select placeholder="请选择简历" style={{ borderRadius: 8 }}>
              {resumes.map(r => (
                <Option key={r.id} value={r.id}>{r.filename}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item label="邮件主题" name="subject">
            <Input 
              placeholder="应聘-{职位}" 
              defaultValue="应聘-{职位}"
              style={{ borderRadius: 8 }}
            />
            <span style={{ color: '#999', fontSize: 12 }}>可用变量: {'{'}职位{'}'}, {'{'}公司{'}'}</span>
          </Form.Item>
          <Form.Item label="邮件正文" name="body">
            <TextArea 
              rows={4} 
              placeholder="您好，我应聘贵公司的{职位}岗位。附件是我的简历，期待您的回复。"
              defaultValue="您好，我应聘贵公司的{职位}岗位。附件是我的简历，期待您的回复。"
              style={{ borderRadius: 8 }}
            />
            <span style={{ color: '#999', fontSize: 12 }}>可用变量: {'{'}职位{'}'}, {'{'}公司{'}'}</span>
          </Form.Item>
          <Space style={{ marginTop: 16 }}>
            <Button onClick={() => setShowSendModal(false)} style={{ borderRadius: 8 }}>取消</Button>
            <Button 
              type="primary" 
              onClick={handleBatchSend}
              disabled={isSending}
              icon={<SendOutlined />}
              style={{ borderRadius: 8 }}
            >
              {isSending ? '发送中...' : '发送邮件'}
            </Button>
          </Space>
        </Form>
      </Modal>
    </div>
  );
};