// src/views/course/CoursePage.jsx - 课程管理页
import { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, Modal, Form, Input, InputNumber, DatePicker, Select, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { getCourseList, createCourse, updateCourse, deleteCourse } from '../../api';
import dayjs from 'dayjs';

const CoursePage = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [form] = Form.useForm();

  // 加载课程列表
  const loadCourses = async (page = 1) => {
    setLoading(true);
    try {
      const result = await getCourseList({ page, page_size: pagination.pageSize });
      setCourses(result.list || []);
      setPagination(prev => ({ ...prev, current: page, total: result.total }));
    } catch (err) { /* handled */ }
    setLoading(false);
  };

  useEffect(() => { loadCourses(); }, []);

  // 打开新增/编辑弹窗
  const openModal = (course = null) => {
    setEditingCourse(course);
    if (course) {
      form.setFieldsValue({
        ...course,
        start_time: course.start_time ? dayjs(course.start_time) : null,
        end_time: course.end_time ? dayjs(course.end_time) : null,
      });
    } else {
      form.resetFields();
    }
    setModalVisible(true);
  };

  // 提交表单
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const data = {
        ...values,
        start_time: values.start_time?.format('YYYY-MM-DD HH:mm:ss'),
        end_time: values.end_time?.format('YYYY-MM-DD HH:mm:ss'),
        available_slots: values.total_slots, // 新建时剩余名额 = 总名额
      };

      if (editingCourse) {
        await updateCourse(editingCourse.id, data);
        message.success('更新成功');
      } else {
        await createCourse(data);
        message.success('创建成功');
      }

      setModalVisible(false);
      loadCourses();
    } catch (err) { /* validation error */ }
  };

  // 删除课程
  const handleDelete = async (id) => {
    try {
      await deleteCourse(id);
      message.success('已下架');
      loadCourses();
    } catch (err) { /* handled */ }
  };

  // 表格列定义
  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    { title: '课程名称', dataIndex: 'name', key: 'name', width: 180 },
    { title: '价格', dataIndex: 'price', key: 'price', width: 100, render: v => `¥${v}` },
    { title: '名额', key: 'slots', width: 120, render: (_, r) => `${r.total_slots - r.available_slots}/${r.total_slots}` },
    { title: '上课时间', dataIndex: 'start_time', key: 'start_time', width: 180, render: v => v ? dayjs(v).format('YYYY-MM-DD HH:mm') : '-' },
    { title: '状态', dataIndex: 'status', key: 'status', width: 80,
      render: v => v === 1 ? <Tag color="green">上架</Tag> : <Tag color="red">下架</Tag>
    },
    {
      title: '操作', key: 'action', width: 160, fixed: 'right',
      render: (_, record) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => openModal(record)}>编辑</Button>
          <Popconfirm title="确定下架此课程？" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" danger icon={<DeleteOutlined />}>下架</Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div style={{ padding: 24, background: '#fff', borderRadius: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>课程管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}
          style={{ background: '#FF6B35', borderColor: '#FF6B35' }}>
          新增课程
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={courses}
        rowKey="id"
        loading={loading}
        pagination={{
          ...pagination,
          onChange: (page) => loadCourses(page),
          showTotal: (total) => `共 ${total} 条`
        }}
        scroll={{ x: 900 }}
      />

      {/* 新增/编辑弹窗 */}
      <Modal
        title={editingCourse ? '编辑课程' : '新增课程'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
        okText="保存"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="课程名称" rules={[{ required: true, message: '请输入课程名称' }]}>
            <Input placeholder="如：瑜伽基础课" />
          </Form.Item>
          <Form.Item name="category_id" label="分类ID" rules={[{ required: true }]}>
            <Select placeholder="选择分类" options={[
              { value: 1, label: '健身' },
              { value: 2, label: '瑜伽' },
              { value: 3, label: '亲子' },
              { value: 4, label: '艺术' },
              { value: 5, label: '养生' },
            ]} />
          </Form.Item>
          <Space style={{ width: '100%' }} size="large">
            <Form.Item name="price" label="价格" rules={[{ required: true }]}>
              <InputNumber min={0} precision={2} prefix="¥" style={{ width: 180 }} />
            </Form.Item>
            <Form.Item name="total_slots" label="总名额" rules={[{ required: true }]}>
              <InputNumber min={1} style={{ width: 180 }} />
            </Form.Item>
          </Space>
          <Space style={{ width: '100%' }} size="large">
            <Form.Item name="start_time" label="开始时间" rules={[{ required: true }]}>
              <DatePicker showTime format="YYYY-MM-DD HH:mm" />
            </Form.Item>
            <Form.Item name="end_time" label="结束时间" rules={[{ required: true }]}>
              <DatePicker showTime format="YYYY-MM-DD HH:mm" />
            </Form.Item>
          </Space>
          <Form.Item name="location" label="上课地点">
            <Input placeholder="如：朝阳区XX瑜伽馆" />
          </Form.Item>
          <Form.Item name="description" label="课程描述">
            <Input.TextArea rows={4} placeholder="课程介绍..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default CoursePage;
