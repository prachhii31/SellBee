import {
  AppstoreOutlined,
  CarOutlined,
  HeartOutlined,
  HomeOutlined,
  IdcardOutlined,
  InboxOutlined,
  LaptopOutlined,
  MobileOutlined,
  ReadOutlined,
  SkinOutlined,
  ThunderboltOutlined,
  ToolOutlined,
  TruckOutlined,
} from "@ant-design/icons";

const ICONS = {
  AppstoreOutlined,
  CarOutlined,
  HeartOutlined,
  HomeOutlined,
  IdcardOutlined,
  InboxOutlined,
  LaptopOutlined,
  MobileOutlined,
  ReadOutlined,
  SkinOutlined,
  ThunderboltOutlined,
  ToolOutlined,
  TruckOutlined,
};

/** Maps the icon name stored on a category to an Ant Design icon. */
export function CategoryIcon({ name, className }: { name?: string; className?: string }) {
  const Icon = ICONS[name as keyof typeof ICONS] ?? AppstoreOutlined;
  return <Icon className={className} />;
}
