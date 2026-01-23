import React from 'react';
import '../utils/Footer.logic.js';

export default function Footer() {
    return (
        <footer className="text-center py-4 border-top mt-5">
            <center>
                <p>
                    &copy; {window.FooterLogic.getCurrentYear()} Level Up Gamer. Todos los derechos reservados.
                </p>
                <p>Contacto: {window.FooterLogic.getContactEmail()}</p>
                <p>
                    Síguenos en nuestras redes sociales: {window.FooterLogic.getSocialNetworks().join(" | ")}
                </p>
            </center>
        </footer>
    )
}
