import java.awt.BorderLayout;
import java.awt.CardLayout;
import java.awt.Color;
import java.awt.Dimension;
import java.awt.FlowLayout;
import java.awt.GridBagConstraints;
import java.awt.GridBagLayout;
import java.awt.GridLayout;
import java.awt.Toolkit;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;

import javax.swing.Box;
import javax.swing.BoxLayout;
import javax.swing.JButton;
import javax.swing.JFrame;
import javax.swing.JLabel;
import javax.swing.JPanel;
import javax.swing.JTextField;
import javax.swing.plaf.multi.MultiLabelUI;

public class Main {
    private JFrame frame;
    private CardLayout cl = new CardLayout();
    private GridBagConstraints gbc = new GridBagConstraints();
    private JPanel cards, loginPanel, mainPanel, loginField, sidebarPanel, mainContent, sidebarPanelKijelentPanel, sidebarPanelMainPanel, sidebarPanelNevPanel;
    private JTextField loginFelh, loginJelsz;
    private JButton loginGomb, visszaGomb, kezdolapGomb, ugyfelekGomb, szamlakGomb, tranzakciokGomb;
    private Felhasznalo aktivFelh;
    private JLabel nev;


    public Main() {
        frame = new JFrame();
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);

        cards = new JPanel(cl);
        loginPanel = new JPanel(new BorderLayout());
        mainPanel = new JPanel(new BorderLayout());
        cards.add(loginPanel,"login");
        cards.add(mainPanel,"main");
        frame.add(cards, BorderLayout.CENTER);
        initLoginOldal();
        frame.setVisible(true);
        frame.setLocationRelativeTo(null);
    }

    private void initLoginOldal() {
        loginPanel.removeAll();
        Felhasznalo[] felhasznalok = osszesFelhasznalo();
        frame.setSize(500,500);
        frame.setLocation(frame.getX() + 150, frame.getY());
        frame.setTitle("Login");

        loginField = new JPanel(new GridLayout(10,1));
        loginFelh = new JTextField(30);
        loginFelh.setText("asd123");
        loginJelsz = new JTextField(30);
        loginJelsz.setText("asd");
        loginGomb = new JButton("Login");
        loginGomb.addActionListener(e ->  {
            for (Felhasznalo f : felhasznalok) {
                if (f.getFelhnev().equals(loginFelh.getText())) {
                    if (f.getJelszo().equals(loginJelsz.getText())) {
                        cl.show(cards, "main");
                        aktivFelh = f;
                        initMainOldal(f);
                        
                    }
                } else System.out.println("asd");
            }

            
            
        });
        loginField.add(loginFelh);
        loginField.add(loginJelsz);
        loginField.add(loginGomb);
        loginPanel.add(loginField, BorderLayout.SOUTH);
    }

    private void initMainOldal(Felhasznalo felh) {
        mainPanel.removeAll();
        frame.setTitle(String.format("Kezdőlap (%s)", aktivFelh.getNev()));
        frame.setSize(800,500);
        frame.setLocation(frame.getX() - 150, frame.getY());
        visszaGomb = new JButton("Kijelntkezés");
        visszaGomb.addActionListener(e ->  {
            cl.show(cards, "login");
            initLoginOldal();
            
        });
        visszaGomb.setBackground(Color.red);

        sidebarPanel = new JPanel();
        sidebarPanel.setLayout(new BorderLayout());
        sidebarPanel.setPreferredSize(new Dimension(150, frame.getHeight()));

        kezdolapGomb = new JButton("Kezdőlap");
        ugyfelekGomb = new JButton("Ügyfelek");
        tranzakciokGomb = new JButton("Tranzakciók");

        sidebarPanelNevPanel = new JPanel(new GridLayout(1,1));
        sidebarPanelKijelentPanel = new JPanel(new GridLayout());
        sidebarPanelMainPanel = new JPanel(new GridBagLayout());

        gbc.gridy = 0;
        gbc.gridx = 0;
        gbc.fill = GridBagConstraints.HORIZONTAL;

        sidebarPanelMainPanel.add(kezdolapGomb, gbc);
        gbc.gridy += 1;

        sidebarPanelMainPanel.add(ugyfelekGomb, gbc);
        gbc.gridy += 1;

        sidebarPanelMainPanel.add(tranzakciokGomb, gbc);
        gbc.gridy += 1;

        sidebarPanelKijelentPanel.add(visszaGomb);

        nev = new JLabel(String.format("%s", aktivFelh.getNev()),JLabel.CENTER);
        sidebarPanelNevPanel.add(nev);

        sidebarPanel.add(sidebarPanelNevPanel, BorderLayout.NORTH);
        sidebarPanel.add(sidebarPanelKijelentPanel, BorderLayout.SOUTH);
        sidebarPanel.add(sidebarPanelMainPanel, BorderLayout.CENTER);
    
        mainContent = new JPanel(cl);
        mainContent.setPreferredSize(new Dimension(500,frame.getHeight()));
        
        mainContent.add(initKezdolap(), "kezdolap");
        mainContent.add(initUgyfelek(), "ugyfelek");
        mainContent.add(initTranzakciok(),"tranzakciok");

        kezdolapGomb.addActionListener(e -> {
            frame.setTitle(String.format("Kezdőlap"));
            cl.show(mainContent, "kezdolap");
        });

        ugyfelekGomb.addActionListener(e -> {
            frame.setTitle(String.format("Ügyfelek"));
            cl.show(mainContent, "ugyfelek");
        });

        tranzakciokGomb.addActionListener(e -> {
            frame.setTitle(String.format("Tranzakciók"));
            cl.show(mainContent, "tranzakciok");
        });



        mainPanel.add(sidebarPanel, BorderLayout.WEST);
        mainPanel.add(mainContent, BorderLayout.CENTER);

    }

    private JPanel initKezdolap() {
        JPanel kezdolapContent = new JPanel(new GridLayout());
        kezdolapContent.add(new JLabel("Kezdőlap"));
        return kezdolapContent;
    }

    private JPanel initUgyfelek() {
        JPanel ugyfelekContent = new JPanel(new GridLayout(ossszesUgyfel().length,1));
        for (Ugyfel u : ossszesUgyfel()) ugyfelekContent.add(new JLabel(String.format("%s | %s | %s | %s | %s | %s\n", u.getNev(),u.getEmail(),u.getTelszam(),u.getLakcim(),u.getSzamlaszam(),u.getSzamlaTipus())));
        return ugyfelekContent;
    }

    private JPanel initTranzakciok() {
        JPanel tranzakciokContent = new JPanel(new GridLayout());
        tranzakciokContent.add(new JLabel("Tranzakciók"));
        return tranzakciokContent;
    }

    private Felhasznalo[] osszesFelhasznalo() {
        Felhasznalo[] felhasznalok = {
            new Felhasznalo("asd123", "asd", "Füty Imre"),
            new Felhasznalo("asd124", "asd", "Füty Imre2")
        };

        return felhasznalok;
    }

    private Ugyfel[] ossszesUgyfel() {
        Ugyfel[] ugyfelek = {
            new Ugyfel("asd", "asd@asd.com", "0670676767", "asd utca 67.", "3275685329857", "Junior"),
            new Ugyfel("asd", "asd@asd.com", "0670676767", "asd utca 67.", "3275685329857", "Junior"),
            new Ugyfel("asd", "asd@asd.com", "0670676767", "asd utca 67.", "3275685329857", "Junior"),
            new Ugyfel("asd", "asd@asd.com", "0670676767", "asd utca 67.", "3275685329857", "Junior")
        };

        return ugyfelek;
    }

    public static void main(String[] args) {
        new Main();
    }
}