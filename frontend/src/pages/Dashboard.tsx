import { Card, Row, Col, Statistic, Button, Tag } from 'antd';
import { ApiOutlined, ClockCircleOutlined, SendOutlined, CalendarOutlined, ArrowRightOutlined, ScanOutlined, FilterOutlined, BranchesOutlined } from '@ant-design/icons';
import { useEffect, useState } from 'react';
import { statsAPI, jobAPI } from '../services/api';
import { DashboardStats, Job } from '../types';

interface DashboardProps {
  onNavigate: (page: string) => void;
}

export const Dashboard = ({ onNavigate }: DashboardProps) => {
  const [stats, setStats] = useState<DashboardStats>({
    today_crawled: 0,
    pending_count: 0,
    delivered_count: 0,
    interview_count: 0,
    today_delivered: 0
  });
  const [recentJobs, setRecentJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const statsData = await statsAPI.dashboard();
        const jobsData = await jobAPI.list({ limit: 5 });
        
        setStats(statsData || {
          today_crawled: 0,
          pending_count: 0,
          delivered_count: 0,
          interview_count: 0,
          today_delivered: 0
        });
        setRecentJobs(jobsData?.data?.data || []);
      } catch (error) {
        console.error('获取数据失败:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statCards = [
    {
      title: '今日发现',
      value: stats.today_crawled || 0,
      icon: <ApiOutlined />,
      color: '#52c41a',
      description: '雷达自动发现的职位'
    },
    {
      title: '待投递',
      value: stats.pending_count || 0,
      icon: <ClockCircleOutlined />,
      color: '#1890ff',
      description: '等待投递的职位'
    },
    {
      title: '已投递',
      value: stats.delivered_count || 0,
      icon: <SendOutlined />,
      color: '#722ed1',
      description: '已发送简历的职位'
    },
    {
      title: '面试中',
      value: stats.interview_count || 0,
      icon: <CalendarOutlined />,
      color: '#fa8c16',
      description: '正在面试的职位'
    }
  ];

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ marginBottom: 8 }}>欢迎回来</h2>
        <p style={{ color: '#666', fontSize: 14 }}>系统已自动开始监控职位信息，以下是今日数据概览</p>
      </div>
      
      <Row gutter={16} style={{ marginBottom: 24 }}>
        {statCards.map((card) => (
          <Col span={6} key={card.title}>
            <Card 
              loading={loading}
              hoverable
              style={{ 
                borderRadius: 12, 
                border: 'none',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
              }}
            >
              <Statistic
                title={<span style={{ color: '#666', fontSize: 13 }}>{card.title}</span>}
                value={card.value}
                prefix={<span style={{ color: card.color, fontSize: 20 }}>{card.icon}</span>}
                valueStyle={{ color: card.color, fontSize: 28, fontWeight: 'bold' }}
                suffix={<span style={{ color: '#999', fontSize: 12, marginLeft: 4 }}>{card.description}</span>}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Card 
            title="快捷操作" 
            style={{ 
              height: '100%',
              borderRadius: 12,
              border: 'none',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Button 
                type="primary" 
                size="large"
                onClick={() => onNavigate('company')}
                style={{ height: 48, borderRadius: 8, fontSize: 15 }}
              >
                <ScanOutlined style={{ marginRight: 8 }} /> 开启职位雷达
              </Button>
              <Button 
                size="large"
                onClick={() => onNavigate('filter')}
                style={{ height: 48, borderRadius: 8, fontSize: 15 }}
              >
                <FilterOutlined style={{ marginRight: 8 }} /> AI智能筛选匹配
              </Button>
              <Button 
                size="large"
                onClick={() => onNavigate('tracking')}
                style={{ height: 48, borderRadius: 8, fontSize: 15 }}
              >
                <BranchesOutlined style={{ marginRight: 8 }} /> 查看投递追踪
              </Button>
            </div>
          </Card>
        </Col>
        <Col span={12}>
          <Card 
            title="最新发现职位" 
            loading={loading}
            style={{ 
              borderRadius: 12,
              border: 'none',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
            }}
          >
            {recentJobs.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {recentJobs.map((job) => (
                  <div 
                    key={job.id}
                    style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '16px',
                      background: '#fafafa',
                      borderRadius: 8,
                      transition: 'all 0.2s',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#f0f5ff';
                      e.currentTarget.style.transform = 'translateX(4px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#fafafa';
                      e.currentTarget.style.transform = 'translateX(0)';
                    }}
                    onClick={() => onNavigate('company')}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 500, fontSize: 14 }}>{job.title}</div>
                      <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>{job.company} · {job.location}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      {job.match_score && (
                        <Tag color={job.match_score >= 70 ? 'green' : job.match_score >= 40 ? 'orange' : 'red'}>
                          {job.match_score}%匹配
                        </Tag>
                      )}
                      <ArrowRightOutlined style={{ color: '#1890ff' }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <ScanOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 12 }} />
                <div style={{ color: '#999' }}>暂无职位数据</div>
                <div style={{ color: '#bbb', fontSize: 12, marginTop: 4 }}>点击上方按钮开启职位雷达</div>
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};