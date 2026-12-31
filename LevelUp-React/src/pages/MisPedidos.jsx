import React from 'react';
import AccountLayout, {
    AccountPending
} from '../components/AccountLayout';

export default function MisPedidos() {
    return (
        <AccountLayout
            title="Mis pedidos"
            subtitle="Consulta y realiza el seguimiento de tus compras."
        >
            <AccountPending
                icon="package"
                title="Tu historial de pedidos"
                description="La consulta de pedidos todavía no está integrada en esta pantalla. Mientras tanto, puedes explorar nuestro catálogo de productos."
                actionLabel="Explorar catálogo"
                actionPath="/productos"
            />
        </AccountLayout>
    );
}