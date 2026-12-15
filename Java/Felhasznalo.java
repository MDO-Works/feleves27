public class Felhasznalo {
    private String felhnev;
    private String jelszo;
    private String nev;
    private String szerepkor;
    
    public Felhasznalo(String felhnev, String jelszo, String nev, String szerepkor) {
        this.felhnev = felhnev;
        this.jelszo = jelszo;
        this.nev = nev;
        this.szerepkor = szerepkor;
    }

    public String getFelhnev() {
        return felhnev;
    }

    public String getJelszo() {
        return jelszo;
    }

    public String getNev() {
        return nev;
    }

    public String getSzerepkor() {
        return szerepkor;
    }
    
    
}
