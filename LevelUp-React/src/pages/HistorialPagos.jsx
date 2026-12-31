import React from 'react';
import AccountLayout, {
    AccountPending
} from '../components/AccountLayout';

export default function HistorialPagos() {
    return (
        <AccountLayout
            title="Historial de pagos"
            subtitle="Consulta los movimientos asociados a tus compras."
        >
            <AccountPending
                icon="wallet"
                title="Tus movimientos de pago"
                description="El historial de transacciones estará disponible cuando se complete la integración del sistema de pagos."
                actionLabel="Volver a mi cuenta"
                actionPath="/mi-cuenta"
            />
        </AccountLayout>
    );
}