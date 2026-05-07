import { useState, useEffect } from 'react';
import { 
  Card, 
  Form, 
  Input, 
  Select, 
  Button, 
  Table,
  Tag,
  Space,
  Checkbox,
  message,
  Modal,
  Empty
} from 'antd';
const { TextArea } = Input;
import { 
  FilterOutlined, 
  ApiOutlined, 
  SendOutlined,
  EyeOutlined,
  BankOutlined
} from '@ant-design/icons';
import { filterAPI, deliveryAPI } from '../services/api';
import { Job, FilterOptions, BlacklistItem, ParsedJD } from '../types';

const { Option } = Select;

export const Filter = () => {
  const [form] = Form.useForm();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJobs, setSelectedJobs] = useState<number[]>([]);
  const [blacklist, setBlacklist] = useState<BlacklistItem[]>([]);
  const [showJDModal, setShowJDModal] = useState(false);
  const [currentJD, setCurrentJD] = useState<ParsedJD | null>(null);
  const [currentJob, setCurrentJob] = useState<Job | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [resumeContent, setResumeContent] = useState<string>('');

  useEffect(() => {
    fetchBlacklist();
  }, []);

  const fetchBlacklist = async () => {
    try {
      const res = await filterAPI.blacklist();
      setBlacklist(res?.data || []);
    } catch (error) {
      console.error('获取黑名单失败:', error);
      setBlacklist([]);
    }
  };

  const handleApplyFilter = async () => {
    const values = form.getFieldsValue() as FilterOptions;
    const res = await filterAPI.apply(values);
    setJobs(res.data);
    setSelectedJobs([]);
  };

  const handleAnalyzeMatch = async () => {
    if (jobs.length === 0) {
      message.warning('请先筛选岗位');
      return;
    }

    setIsAnalyzing(true);
    try {
      const jobIds = jobs.map(j => j.id);
      await filterAPI.match({ jobIds, resumeContent: resumeContent || undefined });
      message.success('匹配分析完成');
      
      await handleApplyFilter();
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleBatchDeliver = async () => {
    if (selectedJobs.length === 0) {
      message.warning('请选择要投递的岗位');
      return;
    }

    try {
      await deliveryAPI.batch({ jobIds: selectedJobs });
      message.success('批量投递完成！系统会使用您在招聘网站上设置的默认简历进行投递');
      setSelectedJobs([]);
      await handleApplyFilter();
    } catch (error: any) {
      if (error.response?.data?.error === '浏览器未安装') {
        message.error('浏览器未安装，请先安装Playwright浏览器');
      } else {
        message.error('投递失败');
      }
    }
  };

  const handleViewJD = async (job: Job) => {
    setCurrentJob(job);
    const res = await filterAPI.parseJD({ jd: job.jd });
    setCurrentJD(res.data);
    setShowJDModal(true);
  };

  const handleAddBlacklist = async () => {
    const value = form.getFieldValue('blacklist_value');
    const type = form.getFieldValue('blacklist_type');
    
    if (!value) {
      message.warning('请输入黑名单内容');
      return;
    }

    await filterAPI.addBlacklist({ type, value });
    message.success('添加成功');
    form.setFieldsValue({ blacklist_value: '' });
    await fetchBlacklist();
  };

  const handleDeleteBlacklist = async (id: number) => {
    await filterAPI.deleteBlacklist(id);
    message.success('删除成功');
    await fetchBlacklist();
  };

  const columns = [
    {
      title: (
        <Checkbox 
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedJobs(jobs.map(j => j.id));
            } else {
              setSelectedJobs([]);
            }
          }}
          checked={selectedJobs.length === jobs.length && jobs.length > 0}
        />
      ),
      key: 'id',
      render: (_text: any, record: Job) => (
        <Checkbox 
          checked={selectedJobs.includes(record.id)}
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedJobs([...selectedJobs, record.id]);
            } else {
              setSelectedJobs(selectedJobs.filter(jid => jid !== record.id));
            }
          }}
        />
      )
    },
    {
      title: '职位名称',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
      render: (title: string, job: Job) => (
        <a 
          href={job.url} 
          target="_blank" 
          rel="noopener noreferrer"
          style={{ color: '#1890ff', cursor: 'pointer' }}
          onClick={(e) => {
            e.stopPropagation();
            handleViewJD(job);
          }}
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
      title: 'HR活跃度',
      dataIndex: 'hr_active',
      key: 'hr_active',
      render: (active: string) => {
        const color = active === 'high' ? 'green' : active === 'medium' ? 'orange' : 'gray';
        const label = active === 'high' ? '高' : active === 'medium' ? '中' : '低';
        return <Tag color={color}>{label}</Tag>;
      }
    },
    {
      title: '来源',
      dataIndex: 'platform',
      key: 'platform',
      render: (platform: string) => {
        const platformMap: { [key: string]: { label: string; color: string } } = {
          'company_discovery': { label: '公司官网', color: 'green' },
          'boss': { label: 'Boss直聘', color: 'blue' },
          'zhaopin': { label: '智联招聘', color: 'orange' },
          '51job': { label: '前程无忧', color: 'purple' }
        };
        const item = platformMap[platform] || { label: platform, color: 'gray' };
        return <Tag color={item.color}>{item.label}</Tag>;
      }
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, job: Job) => (
        <Space>
          <Button size="small" icon={<EyeOutlined />} onClick={() => handleViewJD(job)}>
            查看JD
          </Button>
        </Space>
      )
    }
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>智能筛选</h2>
      
      <Card title="📌 使用说明" style={{ marginBottom: 24, borderColor: '#1890ff', borderWidth: 1 }}>
        <div style={{ color: '#666', lineHeight: 1.8 }}>
          <p><strong>🎯 筛选流程：</strong>设置筛选条件 → 点击"应用筛选" → 选择岗位 → 点击"批量投递"</p>
          <p><strong>📝 简历说明：</strong>投递时会使用您在招聘网站上设置的默认简历，无需在此上传</p>
          <p><strong>🔐 登录要求：</strong>首次投递前，请确保在弹出的浏览器窗口中登录了招聘网站账号</p>
        </div>
      </Card>

      <Card title="筛选条件" style={{ marginBottom: 24 }}>
        <Form form={form} layout="vertical" initialValues={{
          blacklist_enabled: true,
          match_min: 40
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            <Form.Item label="公司名称" name="company">
              <Input placeholder="输入公司名称搜索" />
            </Form.Item>
            <Form.Item label="职位关键词" name="keyword">
              <Input placeholder="输入职位关键词" />
            </Form.Item>
            <Form.Item label="城市" name="city">
              <Select placeholder="请选择城市">
                <Option value="">不限</Option>
                <Option value="北京">北京</Option>
                <Option value="上海">上海</Option>
                <Option value="广州">广州</Option>
                <Option value="深圳">深圳</Option>
                <Option value="杭州">杭州</Option>
              </Select>
            </Form.Item>
            <Form.Item label="经验要求" name="experience">
              <Select placeholder="请选择经验要求">
                <Option value="">不限</Option>
                <Option value="应届生">应届生</Option>
                <Option value="1-3年">1-3年</Option>
                <Option value="3-5年">3-5年</Option>
                <Option value="5-10年">5-10年</Option>
              </Select>
            </Form.Item>
            <Form.Item label="最低薪资(K)" name="salary_min">
              <Input type="number" placeholder="0表示不限" />
            </Form.Item>
            <Form.Item label="最高薪资(K)" name="salary_max">
              <Input type="number" placeholder="0表示不限" />
            </Form.Item>
            <Form.Item label="HR活跃度" name="hr_active">
              <Select placeholder="请选择活跃度">
                <Option value="">不限</Option>
                <Option value="high">高</Option>
                <Option value="medium">中</Option>
                <Option value="low">低</Option>
              </Select>
            </Form.Item>
            <Form.Item label="最低匹配度(%)" name="match_min">
              <Select>
                <Option value="0">全部</Option>
                <Option value="40">中(40%)</Option>
                <Option value="70">高(70%)</Option>
              </Select>
            </Form.Item>
            <Form.Item label="行业" name="industry">
              <Select placeholder="请选择行业">
                <Option value="">不限</Option>
                <Option value="互联网">互联网</Option>
                <Option value="金融">金融</Option>
                <Option value="教育">教育</Option>
                <Option value="医疗">医疗</Option>
                <Option value="制造">制造</Option>
                <Option value="零售">零售</Option>
              </Select>
            </Form.Item>
            <Form.Item label="公司规模" name="company_size">
              <Select placeholder="请选择公司规模">
                <Option value="">不限</Option>
                <Option value="初创">初创(50人以下)</Option>
                <Option value="中小型">中小型(50-200人)</Option>
                <Option value="中大型">中大型(200-1000人)</Option>
                <Option value="大型">大型(1000人以上)</Option>
              </Select>
            </Form.Item>
            <Form.Item label="启用黑名单" name="blacklist_enabled" valuePropName="checked">
              <Checkbox>过滤黑名单公司/关键词</Checkbox>
            </Form.Item>
            <Form.Item label="仅显示有邮箱" name="has_email" valuePropName="checked">
              <Checkbox>只显示包含邮箱的职位</Checkbox>
            </Form.Item>
          </div>

          <div style={{ marginTop: 16, padding: 16, backgroundColor: '#f5f5f5', borderRadius: 8 }}>
            <div style={{ fontSize: 14, fontWeight: 'bold', marginBottom: 12, color: '#1890ff' }}>
              📝 自定义简历内容（用于AI匹配分析）
            </div>
            <TextArea
              rows={4}
              placeholder="输入您的简历内容或核心技能，AI将基于这些信息进行职位匹配分析。例如：产品经理，5年经验，熟悉需求分析、用户研究、项目管理，掌握Axure、Figma等工具..."
              value={resumeContent}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setResumeContent(e.target.value)}
              style={{ width: '100%' }}
            />
            <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
              提示：填写简历内容可以提高AI匹配分析的准确性
            </div>
          </div>
          
          <Space>
            <Button 
              type="primary" 
              onClick={handleApplyFilter} 
              icon={<FilterOutlined />}
            >
              应用筛选
            </Button>
            <Button 
              onClick={handleAnalyzeMatch} 
              disabled={isAnalyzing}
              icon={<ApiOutlined />}
            >
              {isAnalyzing ? '分析中...' : 'AI匹配分析'}
            </Button>
            <Button 
              type="primary"
              onClick={handleBatchDeliver}
              disabled={selectedJobs.length === 0}
              icon={<SendOutlined />}
            >
              批量投递 ({selectedJobs.length})
            </Button>
          </Space>
        </Form>
      </Card>

      <Card title="黑名单管理" style={{ marginBottom: 24 }}>
        <Form form={form} layout="inline">
          <Form.Item label="类型" name="blacklist_type">
            <Select style={{ width: 120 }}>
              <Option value="company">公司</Option>
              <Option value="keyword">关键词</Option>
            </Select>
          </Form.Item>
          <Form.Item label="内容" name="blacklist_value">
            <Input placeholder="输入公司名或关键词" style={{ width: 200 }} />
          </Form.Item>
          <Button type="primary" onClick={handleAddBlacklist} icon={<BankOutlined />}>
            添加黑名单
          </Button>
        </Form>
        
        <div style={{ marginTop: 16 }}>
          {blacklist.length > 0 ? (
            <Space wrap>
              {blacklist.map(item => (
                <Tag 
                  key={item.id} 
                  color={item.type === 'company' ? 'red' : 'orange'}
                  closable
                  onClose={() => handleDeleteBlacklist(item.id)}
                >
                  {item.type === 'company' ? '公司:' : '关键词:'} {item.value}
                </Tag>
              ))}
            </Space>
          ) : (
            <Empty description="暂无黑名单" />
          )}
        </div>
      </Card>

      <Card title="筛选结果">
        {jobs.length > 0 ? (
          <Table
            columns={columns}
            dataSource={jobs}
            rowKey="id"
            pagination={{ pageSize: 20 }}
            scroll={{ x: 1200 }}
          />
        ) : (
          <Empty description="暂无数据，请先筛选" />
        )}
      </Card>

      <Modal
        title={`${currentJob?.title} - ${currentJob?.company}`}
        open={showJDModal}
        onCancel={() => setShowJDModal(false)}
        width={900}
        footer={null}
      >
        {currentJob && (
          <div style={{ maxHeight: 600, overflowY: 'auto' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24, paddingBottom: 24, borderBottom: '1px solid #f0f0f0' }}>
              <div>
                <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>薪资</div>
                <div style={{ fontSize: 16, fontWeight: 'bold', color: '#1890ff' }}>{currentJob.salary}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>地点</div>
                <div style={{ fontSize: 16 }}>{currentJob.location}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>经验要求</div>
                <div style={{ fontSize: 16 }}>{currentJob.experience}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>学历要求</div>
                <div style={{ fontSize: 16 }}>{currentJob.education}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>公司规模</div>
                <div style={{ fontSize: 16 }}>{currentJob.company_size}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>行业</div>
                <div style={{ fontSize: 16 }}>{currentJob.industry}</div>
              </div>
            </div>

            {currentJob.email && (
              <div style={{ marginBottom: 24, padding: 16, backgroundColor: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: 8 }}>
                <div style={{ fontSize: 12, color: '#52c41a', marginBottom: 8 }}>📧 招聘邮箱</div>
                <a href={`mailto:${currentJob.email}`} style={{ fontSize: 16, color: '#1890ff' }}>
                  {currentJob.email}
                </a>
              </div>
            )}

            {currentJob.tags && (
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 12, color: '#999', marginBottom: 8 }}>职位标签</div>
                <Space wrap>
                  {currentJob.tags.split(',').map((tag, index) => (
                    <Tag key={index} color="blue">{tag.trim()}</Tag>
                  ))}
                </Space>
              </div>
            )}

            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 12, color: '#999', marginBottom: 8 }}>职位来源</div>
              <a href={currentJob.url} target="_blank" rel="noopener noreferrer" style={{ color: '#1890ff' }}>
                {currentJob.url}
              </a>
            </div>

            {currentJD && (
              <>
                {currentJD.responsibilities.length > 0 && (
                  <div style={{ marginBottom: 24 }}>
                    <h4 style={{ color: '#1890ff', marginBottom: 8, fontSize: 14 }}>📋 核心职责</h4>
                    <ul style={{ margin: 0, paddingLeft: 20 }}>
                      {currentJD.responsibilities.map((item, index) => (
                        <li key={index} style={{ marginBottom: 8, lineHeight: 1.6 }}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {currentJD.requirements.length > 0 && (
                  <div style={{ marginBottom: 24 }}>
                    <h4 style={{ color: '#1890ff', marginBottom: 8, fontSize: 14 }}>🎯 任职要求</h4>
                    <ul style={{ margin: 0, paddingLeft: 20 }}>
                      {currentJD.requirements.map((item, index) => (
                        <li key={index} style={{ marginBottom: 8, lineHeight: 1.6 }}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {currentJD.skills.length > 0 && (
                  <div style={{ marginBottom: 24 }}>
                    <h4 style={{ color: '#1890ff', marginBottom: 8, fontSize: 14 }}>💡 技能要求</h4>
                    <Space wrap>
                      {currentJD.skills.map((skill, index) => (
                        <Tag key={index} color="green">{skill}</Tag>
                      ))}
                    </Space>
                  </div>
                )}

                {currentJD.risks.length > 0 && (
                  <div style={{ marginBottom: 24, padding: 16, backgroundColor: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 8 }}>
                    <h4 style={{ color: '#ff4d4f', marginBottom: 8, fontSize: 14 }}>⚠️ 风险信号</h4>
                    <Space wrap>
                      {currentJD.risks.map((risk, index) => (
                        <Tag key={index} color="red">{risk}</Tag>
                      ))}
                    </Space>
                  </div>
                )}
              </>
            )}

            {(!currentJD || (!currentJD.responsibilities.length && !currentJD.requirements.length)) && currentJob.jd && (
              <div style={{ marginBottom: 24 }}>
                <h4 style={{ color: '#1890ff', marginBottom: 8, fontSize: 14 }}>📄 职位描述</h4>
                <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, color: '#333' }}>
                  {currentJob.jd}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};