import React from 'react';
import AdminLayout from '../../components/AdminLayout';
import AdminPending from '../../components/AdminPending';

const features = [
    {
        icon: 'orders',
        title: 'Historial de pedidos',
        description:
            'Consulta los pedidos registrados y sus detalles.'
    },
    {
        icon: 'package',
        title: 'Seguimiento de pedidos',
        description:
            'Supervisa el estado y la preparación de las compras.'
    },
    {
        icon: 'users',
        title: 'Información del cliente',
        description:
            'Consulta los datos asociados a cada pedido.'
    },
    {
        icon: 'dashboard',
        title: 'Indicadores de pedidos',
        description:
            'Visualiza métricas basadas en los pedidos registrados.'
    }
];

export default function PedidosAdmin() {
    return (
        <AdminLayout
            title="Gestión de pedidos"
            subtitle="Consulta y administra las compras de LevelUp Gamer."
        >
            <AdminPending
                icon="orders"
                title="Centro de gestión de pedidos"
                description="Estamos preparando un espacio centralizado para administrar los pedidos, consultar sus detalles y supervisar su estado."
                features={features}
            />
        </AdminLayout>
    );
}