import { Layout as AntLayout, Menu, theme } from 'antd';
import { BarChartOutlined, ScanOutlined, FilterOutlined, BranchesOutlined, RocketOutlined } from '@ant-design/icons';

const { Header, Content, Sider } = AntLayout;

interface LayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onPageChange: (page: string) => void;
}

const menuItems = [
  { key: 'dashboard', label: '仪表盘', icon: <BarChartOutlined /> },
  { key: 'company', label: '职位雷达', icon: <ScanOutlined /> },
  { key: 'filter', label: '智能筛选', icon: <FilterOutlined /> },
  { key: 'tracking', label: '投递追踪', icon: <BranchesOutlined /> }
];

export const Layout = ({ children, currentPage, onPageChange }: LayoutProps) => {
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Header style={{ padding: 0 }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          height: '100%', 
          padding: '0 24px',
          background: '#1890ff'
        }}>
          <RocketOutlined style={{ fontSize: 24, color: '#fff', marginRight: 12 }} />
          <h1 style={{ color: '#fff', margin: 0, fontSize: 18 }}>求职助手</h1>
        </div>
      </Header>
      <AntLayout>
        <Sider width={200} style={{ background: colorBgContainer }}>
          <Menu
            mode="inline"
            selectedKeys={[currentPage]}
            items={menuItems}
            onClick={({ key }) => onPageChange(key)}
            style={{ height: '100%', borderRight: 0 }}
          />
        </Sider>
        <AntLayout style={{ padding: '24px' }}>
          <Content
            style={{
              padding: 24,
              margin: 0,
              minHeight: 280,
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
            }}
          >
            {children}
          </Content>
        </AntLayout>
      </AntLayout>
    </AntLayout>
  );
};