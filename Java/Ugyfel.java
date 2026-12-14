public class Ugyfel {
    private String nev;
    private String email;
    private String telszam;
    private String lakcim;
    private String szamlaszam;
    private String szamlaTipus;
    
    public Ugyfel(String nev, String email, String telszam, String lakcim, String szamlaszam, String szamlaTipus) {
        this.nev = nev;
        this.email = email;
        this.telszam = telszam;
        this.lakcim = lakcim;
        this.szamlaszam = szamlaszam;
        this.szamlaTipus = szamlaTipus;
    }

    public String getNev() {
        return nev;
    }

    public String getEmail() {
        return email;
    }

    public String getTelszam() {
        return telszam;
    }

    public String getLakcim() {
        return lakcim;
    }

    public String getSzamlaszam() {
        return szamlaszam;
    }

    public String getSzamlaTipus() {
        return szamlaTipus;
    }
}
