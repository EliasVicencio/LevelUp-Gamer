import React from 'react';
import AdminLayout from '../../components/AdminLayout';
import AdminPending from '../../components/AdminPending';

const features = [
    {
        icon: 'wallet',
        title: 'Historial de transacciones',
        description:
            'Consulta los pagos registrados en la plataforma.'
    },
    {
        icon: 'shield',
        title: 'Verificación de pagos',
        description:
            'Consulta el estado de las transacciones procesadas.'
    },
    {
        icon: 'orders',
        title: 'Pagos asociados a pedidos',
        description:
            'Relaciona las transacciones con sus respectivos pedidos.'
    },
    {
        icon: 'dashboard',
        title: 'Indicadores financieros',
        description:
            'Visualiza métricas de ingresos y transacciones reales.'
    }
];

export default function PagosAdmin() {
    return (
        <AdminLayout
            title="Gestión de pagos"
            subtitle="Supervisa las transacciones y los pagos de tu tienda."
        >
            <AdminPending
                icon="wallet"
                title="Centro de gestión de pagos"
                description="Este espacio estará disponible cuando se complete la integración de los medios de pago y el procesamiento de transacciones."
                features={features}
            />
        </AdminLayout>
    );
}