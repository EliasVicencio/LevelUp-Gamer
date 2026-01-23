import logo from "../assets/ChatGPT Image 10 sept 2025, 13_43_23.png";

export default function Home() {
    return (
        <main>
            <section class="hero">
                <h2><center>Bienvenido a Level Up Gamer</center></h2>
                <p><center>Encuentra los mejores productos al mejor precio</center></p>
            </section>

            <section class="about-us">
                <h2>Conoce más sobre nosotros</h2>
                <img src={logo} alt="logo" />
            </section>
        </main>
    )
}
