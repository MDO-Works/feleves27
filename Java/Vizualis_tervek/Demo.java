package Vizualis_tervek;
import javax.swing.*;
import javax.swing.border.EmptyBorder;
import javax.swing.border.LineBorder;
import javax.swing.event.DocumentEvent;
import javax.swing.event.DocumentListener;
import javax.swing.table.DefaultTableCellRenderer;
import javax.swing.table.DefaultTableModel;
import javax.swing.table.TableRowSorter;
import java.awt.*;
import java.text.NumberFormat;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

public class Demo extends JFrame {

    // Színpaletta
    private static final Color SIDEBAR_BG = new Color(30, 41, 59);
    private static final Color SIDEBAR_HOVER = new Color(51, 65, 85);
    private static final Color ACCENT_BLUE = new Color(37, 99, 235);
    private static final Color BG_LIGHT = new Color(241, 245, 249);
    private static final Color CARD_BG = Color.WHITE;
    private static final Color TEXT_DARK = new Color(15, 23, 42);
    private static final Color TEXT_MUTED = new Color(100, 116, 139);

    // Felhasználói modell a beléptetéshez
    static class AdminUser {
        String username;
        String password;
        String fullName;
        String role; // "ADMIN" vagy "OPERATOR"

        AdminUser(String username, String password, String fullName, String role) {
            this.username = username;
            this.password = password;
            this.fullName = fullName;
            this.role = role;
        }
    }

    private final AdminUser currentUser;

    // Elrendezés és adatmodellek
    private CardLayout cardLayout;
    private JPanel mainContentPanel;
    private DefaultTableModel customerTableModel;
    private JTable customerTable;
    private TableRowSorter<DefaultTableModel> tableSorter;

    // KPI címkék frissítéshez
    private JLabel totalBalanceLabel;
    private JLabel activeUsersLabel;

    public Demo(AdminUser user) {
        this.currentUser = user;

        setTitle("FitymaBank - Adminisztrációs Központ [" + user.role + "]");
        setSize(1150, 720);
        setMinimumSize(new Dimension(950, 600));
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setLocationRelativeTo(null);
        setLayout(new BorderLayout());

        initSidebar();
        initMainContent();
        updateKPIs();
    }

    private void initSidebar() {
        JPanel sidebar = new JPanel();
        sidebar.setBackground(SIDEBAR_BG);
        sidebar.setPreferredSize(new Dimension(240, getHeight()));
        sidebar.setLayout(new BorderLayout());

        // Logó / Fejléc
        JPanel brandPanel = new JPanel(new FlowLayout(FlowLayout.LEFT, 20, 25));
        brandPanel.setBackground(SIDEBAR_BG);
        JLabel brandLabel = new JLabel("FitymaBANK ADMIN");
        brandLabel.setForeground(Color.WHITE);
        brandLabel.setFont(new Font("SansSerif", Font.BOLD, 18));
        brandPanel.add(brandLabel);
        sidebar.add(brandPanel, BorderLayout.NORTH);

        // Menüpontok
        JPanel menuPanel = new JPanel();
        menuPanel.setBackground(SIDEBAR_BG);
        menuPanel.setLayout(new BoxLayout(menuPanel, BoxLayout.Y_AXIS));
        menuPanel.setBorder(new EmptyBorder(10, 10, 10, 10));

        menuPanel.add(createNavButton("Áttekintés (Dashboard)", "DASHBOARD"));
        menuPanel.add(Box.createRigidArea(new Dimension(0, 8)));
        menuPanel.add(createNavButton("Ügyfelek és Számlák", "CUSTOMERS"));
        menuPanel.add(Box.createRigidArea(new Dimension(0, 8)));
        menuPanel.add(createNavButton("Tranzakciós Napló", "TRANSACTIONS"));

        sidebar.add(menuPanel, BorderLayout.CENTER);

        // Alsó admin infó + Kijelentkezés gomb
        JPanel footerPanel = new JPanel(new BorderLayout(0, 10));
        footerPanel.setBackground(new Color(15, 23, 42));
        footerPanel.setBorder(new EmptyBorder(15, 20, 15, 20));

        String roleDisplay = "ADMIN".equals(currentUser.role) ? "Rendszergazda" : "Ügyintéző (Csak olvasás)";
        JLabel adminInfo = new JLabel("<html><font color='white'><b>" + currentUser.fullName + "</b></font><br><font color='#94a3b8'>" + roleDisplay + "</font></html>");
        footerPanel.add(adminInfo, BorderLayout.CENTER);

        JButton logoutBtn = new JButton("Kijelentkezés");
        logoutBtn.setBackground(new Color(220, 38, 38));
        logoutBtn.setForeground(Color.WHITE);
        logoutBtn.setFocusPainted(false);
        logoutBtn.setFont(new Font("SansSerif", Font.BOLD, 12));
        logoutBtn.setCursor(new Cursor(Cursor.HAND_CURSOR));
        logoutBtn.addActionListener(e -> logout());
        footerPanel.add(logoutBtn, BorderLayout.SOUTH);

        sidebar.add(footerPanel, BorderLayout.SOUTH);
        add(sidebar, BorderLayout.WEST);
    }

    private void logout() {
        dispose(); // Bezárja a főablakot
        startApplication(); // Újraindítja a bejelentkező ablakot
    }

    private JButton createNavButton(String text, String cardName) {
        JButton btn = new JButton(text);
        btn.setMaximumSize(new Dimension(Integer.MAX_VALUE, 45));
        btn.setForeground(Color.WHITE);
        btn.setBackground(SIDEBAR_BG);
        btn.setFont(new Font("SansSerif", Font.PLAIN, 14));
        btn.setFocusPainted(false);
        btn.setBorderPainted(false);
        btn.setHorizontalAlignment(SwingConstants.LEFT);
        btn.setBorder(new EmptyBorder(0, 15, 0, 15));
        btn.setCursor(new Cursor(Cursor.HAND_CURSOR));

        btn.addMouseListener(new java.awt.event.MouseAdapter() {
            public void mouseEntered(java.awt.event.MouseEvent evt) {
                btn.setBackground(SIDEBAR_HOVER);
            }
            public void mouseExited(java.awt.event.MouseEvent evt) {
                btn.setBackground(SIDEBAR_BG);
            }
        });

        btn.addActionListener(e -> cardLayout.show(mainContentPanel, cardName));
        return btn;
    }

    private void initMainContent() {
        cardLayout = new CardLayout();
        mainContentPanel = new JPanel(cardLayout);
        mainContentPanel.setBackground(BG_LIGHT);

        mainContentPanel.add(createDashboardView(), "DASHBOARD");
        mainContentPanel.add(createCustomersView(), "CUSTOMERS");
        mainContentPanel.add(createTransactionsView(), "TRANSACTIONS");

        add(mainContentPanel, BorderLayout.CENTER);
    }

    // 1. NÉZET: DASHBOARD
    private JPanel createDashboardView() {
        JPanel panel = new JPanel(new BorderLayout(20, 20));
        panel.setBackground(BG_LIGHT);
        panel.setBorder(new EmptyBorder(25, 30, 25, 30));

        JLabel title = new JLabel("Rendszer Áttekintés");
        title.setFont(new Font("SansSerif", Font.BOLD, 24));
        title.setForeground(TEXT_DARK);
        panel.add(title, BorderLayout.NORTH);

        JPanel kpiGrid = new JPanel(new GridLayout(1, 3, 20, 0));
        kpiGrid.setBackground(BG_LIGHT);
        kpiGrid.setPreferredSize(new Dimension(getWidth(), 130));

        totalBalanceLabel = new JLabel("0 Ft");
        activeUsersLabel = new JLabel("0 fő");
        JLabel dailyTxLabel = new JLabel("142 db");

        kpiGrid.add(createKpiCard("Összes kezelt vagyon", totalBalanceLabel, new Color(16, 185, 129)));
        kpiGrid.add(createKpiCard("Regisztrált ügyfelek", activeUsersLabel, ACCENT_BLUE));
        kpiGrid.add(createKpiCard("Mai tranzakciók", dailyTxLabel, new Color(245, 158, 11)));

        JPanel centerContainer = new JPanel(new BorderLayout(0, 20));
        centerContainer.setBackground(BG_LIGHT);
        centerContainer.add(kpiGrid, BorderLayout.NORTH);

        JPanel alertCard = new JPanel(new BorderLayout());
        alertCard.setBackground(CARD_BG);
        alertCard.setBorder(BorderFactory.createCompoundBorder(
                new LineBorder(new Color(226, 232, 240), 1),
                new EmptyBorder(20, 20, 20, 20)
        ));

        JLabel alertTitle = new JLabel("Biztonsági és Rendszer Értesítések");
        alertTitle.setFont(new Font("SansSerif", Font.BOLD, 16));
        alertCard.add(alertTitle, BorderLayout.NORTH);

        JTextArea logArea = new JTextArea(
                "• [13:45] Sikeres belépés: " + currentUser.fullName + " (" + currentUser.username + ")\n" +
                "• [10:42] Automatikus napi adatbázis mentés sikeresen lefutott.\n" +
                "• [09:15] Szokatlanul nagy összegű utalás észlelve (Számla: 11773016-00482910) - Jóváhagyva.\n" +
                "• [08:00] GIRO azonnali fizetési rendszer kapcsolat: AKTÍV (12 ms válaszidő)."
        );
        logArea.setEditable(false);
        logArea.setFont(new Font("Monospaced", Font.PLAIN, 13));
        logArea.setForeground(TEXT_DARK);
        logArea.setBorder(new EmptyBorder(15, 0, 0, 0));
        alertCard.add(logArea, BorderLayout.CENTER);

        centerContainer.add(alertCard, BorderLayout.CENTER);
        panel.add(centerContainer, BorderLayout.CENTER);

        return panel;
    }

    private JPanel createKpiCard(String title, JLabel valueLabel, Color stripeColor) {
        JPanel card = new JPanel(new BorderLayout());
        card.setBackground(CARD_BG);
        card.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createMatteBorder(0, 5, 0, 0, stripeColor),
                new EmptyBorder(20, 20, 20, 20)
        ));

        JLabel titleLbl = new JLabel(title);
        titleLbl.setFont(new Font("SansSerif", Font.PLAIN, 14));
        titleLbl.setForeground(TEXT_MUTED);

        valueLabel.setFont(new Font("SansSerif", Font.BOLD, 26));
        valueLabel.setForeground(TEXT_DARK);

        card.add(titleLbl, BorderLayout.NORTH);
        card.add(valueLabel, BorderLayout.CENTER);
        return card;
    }

    // 2. NÉZET: ÜGYFELEK KEZELÉSE
    private JPanel createCustomersView() {
        JPanel panel = new JPanel(new BorderLayout(15, 15));
        panel.setBackground(BG_LIGHT);
        panel.setBorder(new EmptyBorder(25, 30, 25, 30));

        JPanel topPanel = new JPanel(new BorderLayout(10, 10));
        topPanel.setBackground(BG_LIGHT);

        JLabel title = new JLabel("Ügyfelek és Bankszámlák");
        title.setFont(new Font("SansSerif", Font.BOLD, 24));
        topPanel.add(title, BorderLayout.WEST);

        JPanel actionBar = new JPanel(new FlowLayout(FlowLayout.RIGHT, 10, 0));
        actionBar.setBackground(BG_LIGHT);

        JTextField searchField = new JTextField(18);
        searchField.setToolTipText("Keresés név vagy számlaszám alapján...");
        searchField.setPreferredSize(new Dimension(200, 35));

        JButton addBtn = createStyledButton("+ Új ügyfél", ACCENT_BLUE);
        JButton toggleStatusBtn = createStyledButton("Zárolás / Aktiválás", new Color(234, 88, 12));

        // Jogosultság ellenőrzés: OPERATOR nem módosíthat
        boolean isAdmin = "ADMIN".equals(currentUser.role);
        addBtn.setEnabled(isAdmin);
        toggleStatusBtn.setEnabled(isAdmin);
        if (!isAdmin) {
            addBtn.setToolTipText("Csak Rendszergazda jogosultsággal érhető el");
            toggleStatusBtn.setToolTipText("Csak Rendszergazda jogosultsággal érhető el");
        }

        actionBar.add(new JLabel("Keresés:"));
        actionBar.add(searchField);
        actionBar.add(toggleStatusBtn);
        actionBar.add(addBtn);

        topPanel.add(actionBar, BorderLayout.EAST);
        panel.add(topPanel, BorderLayout.NORTH);

        String[] columns = {"ID", "Ügyfél neve", "Számlaszám", "Egyenleg (Ft)", "Státusz"};
        Object[][] initialData = {
                {"1001", "Nagy Eszter", "11773016-00482910", 2450000L, "Aktív"},
                {"1002", "Szabó Péter", "11773016-00918273", 480500L, "Aktív"},
                {"1003", "Tóth Katalin", "11773016-00112233", 12800000L, "Aktív"},
                {"1004", "Horváth Bence", "11773016-00556677", 15200L, "Zárolva"},
                {"1005", "Varga Zsófia", "11773016-00889900", 890000L, "Aktív"}
        };

        customerTableModel = new DefaultTableModel(initialData, columns) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false;
            }
        };

        customerTable = new JTable(customerTableModel);
        customerTable.setRowHeight(36);
        customerTable.setFont(new Font("SansSerif", Font.PLAIN, 14));
        customerTable.getTableHeader().setFont(new Font("SansSerif", Font.BOLD, 14));
        customerTable.setSelectionMode(ListSelectionModel.SINGLE_SELECTION);

        customerTable.getColumnModel().getColumn(3).setCellRenderer(new DefaultTableCellRenderer() {
            NumberFormat nf = NumberFormat.getIntegerInstance(new Locale("hu", "HU"));
            @Override
            public Component getTableCellRendererComponent(JTable table, Object value, boolean isSelected, boolean hasFocus, int row, int column) {
                Component c = super.getTableCellRendererComponent(table, value, isSelected, hasFocus, row, column);
                setHorizontalAlignment(SwingConstants.RIGHT);
                if (value instanceof Number) {
                    setText(nf.format(value) + " Ft");
                }
                return c;
            }
        });

        customerTable.getColumnModel().getColumn(4).setCellRenderer(new DefaultTableCellRenderer() {
            @Override
            public Component getTableCellRendererComponent(JTable table, Object value, boolean isSelected, boolean hasFocus, int row, int column) {
                Component c = super.getTableCellRendererComponent(table, value, isSelected, hasFocus, row, column);
                setHorizontalAlignment(SwingConstants.CENTER);
                setFont(new Font("SansSerif", Font.BOLD, 13));
                if ("Aktív".equals(value)) {
                    setForeground(new Color(22, 163, 74));
                } else {
                    setForeground(new Color(220, 38, 38));
                }
                return c;
            }
        });

        tableSorter = new TableRowSorter<>(customerTableModel);
        customerTable.setRowSorter(tableSorter);
        searchField.getDocument().addDocumentListener(new DocumentListener() {
            public void insertUpdate(DocumentEvent e) { filter(); }
            public void removeUpdate(DocumentEvent e) { filter(); }
            public void changedUpdate(DocumentEvent e) { filter(); }
            private void filter() {
                String text = searchField.getText();
                if (text.trim().isEmpty()) {
                    tableSorter.setRowFilter(null);
                } else {
                    tableSorter.setRowFilter(RowFilter.regexFilter("(?i)" + text));
                }
            }
        });

        addBtn.addActionListener(e -> showAddCustomerDialog());
        toggleStatusBtn.addActionListener(e -> toggleSelectedCustomerStatus());

        JScrollPane scrollPane = new JScrollPane(customerTable);
        scrollPane.setBorder(new LineBorder(new Color(226, 232, 240)));
        panel.add(scrollPane, BorderLayout.CENTER);

        return panel;
    }

    // 3. NÉZET: TRANZAKCIÓK
    private JPanel createTransactionsView() {
        JPanel panel = new JPanel(new BorderLayout(15, 15));
        panel.setBackground(BG_LIGHT);
        panel.setBorder(new EmptyBorder(25, 30, 25, 30));

        JLabel title = new JLabel("Legutóbbi Tranzakciók");
        title.setFont(new Font("SansSerif", Font.BOLD, 24));
        panel.add(title, BorderLayout.NORTH);

        String[] cols = {"Tranzakció ID", "Időpont", "Küldő számla", "Kedvezményezett", "Összeg", "Típus"};
        Object[][] data = {
                {"TX-90812", "2026-11-30 13:10", "11773016-00482910", "MVM Next Energiaker.", "-24 500 Ft", "Csoportos beszedés"},
                {"TX-90811", "2026-11-30 12:45", "11773016-00112233", "Külföldi partner (SEPA)", "-450 000 Ft", "Deviza utalás"},
                {"TX-90810", "2026-11-30 11:20", "Munkáltató Kft.", "11773016-00918273", "+520 000 Ft", "Bérutalás"},
                {"TX-90809", "2026-11-30 09:05", "11773016-00889900", "ATM Készpénzfelvét", "-60 000 Ft", "Kártyás művelet"}
        };

        JTable txTable = new JTable(new DefaultTableModel(data, cols));
        txTable.setRowHeight(35);
        txTable.setFont(new Font("SansSerif", Font.PLAIN, 14));
        txTable.getTableHeader().setFont(new Font("SansSerif", Font.BOLD, 14));
        txTable.setEnabled(false);

        panel.add(new JScrollPane(txTable), BorderLayout.CENTER);
        return panel;
    }

    private JButton createStyledButton(String text, Color bg) {
        JButton btn = new JButton(text);
        btn.setBackground(bg);
        btn.setForeground(Color.WHITE);
        btn.setFont(new Font("SansSerif", Font.BOLD, 13));
        btn.setFocusPainted(false);
        btn.setPreferredSize(new Dimension(150, 35));
        btn.setCursor(new Cursor(Cursor.HAND_CURSOR));
        return btn;
    }

    private void showAddCustomerDialog() {
        JTextField nameField = new JTextField();
        JTextField accountField = new JTextField("11773016-");
        JTextField balanceField = new JTextField("0");

        JPanel form = new JPanel(new GridLayout(0, 1, 5, 5));
        form.add(new JLabel("Ügyfél teljes neve:"));
        form.add(nameField);
        form.add(new JLabel("Bankszámlaszám:"));
        form.add(accountField);
        form.add(new JLabel("Nyitó egyenleg (Ft):"));
        form.add(balanceField);

        int result = JOptionPane.showConfirmDialog(this, form, "Új ügyfélszámla nyitása",
                JOptionPane.OK_CANCEL_OPTION, JOptionPane.PLAIN_MESSAGE);

        if (result == JOptionPane.OK_OPTION) {
            try {
                String name = nameField.getText().trim();
                String acc = accountField.getText().trim();
                long balance = Long.parseLong(balanceField.getText().trim());

                if (name.isEmpty() || acc.isEmpty()) {
                    throw new IllegalArgumentException("Minden mező kitöltése kötelező!");
                }

                String newId = String.valueOf(1001 + customerTableModel.getRowCount());
                customerTableModel.addRow(new Object[]{newId, name, acc, balance, "Aktív"});
                updateKPIs();
            } catch (Exception ex) {
                JOptionPane.showMessageDialog(this, "Hibás adatbevitel: " + ex.getMessage(),
                        "Hiba", JOptionPane.ERROR_MESSAGE);
            }
        }
    }

    private void toggleSelectedCustomerStatus() {
        int viewRow = customerTable.getSelectedRow();
        if (viewRow == -1) {
            JOptionPane.showMessageDialog(this, "Válassz ki egy ügyfelet a táblázatból!",
                    "Nincs kijelölés", JOptionPane.WARNING_MESSAGE);
            return;
        }
        int modelRow = customerTable.convertRowIndexToModel(viewRow);
        String currentStatus = (String) customerTableModel.getValueAt(modelRow, 4);
        String newStatus = "Aktív".equals(currentStatus) ? "Zárolva" : "Aktív";
        customerTableModel.setValueAt(newStatus, modelRow, 4);
    }

    private void updateKPIs() {
        long total = 0;
        int count = customerTableModel.getRowCount();
        for (int i = 0; i < count; i++) {
            total += ((Number) customerTableModel.getValueAt(i, 3)).longValue();
        }
        NumberFormat nf = NumberFormat.getIntegerInstance(new Locale("hu", "HU"));
        totalBalanceLabel.setText(nf.format(total) + " Ft");
        activeUsersLabel.setText(count + " fő");
    }

    // ==========================================
    // BEJELENTKEZŐ ABLAK (LOGIN DIALOG)
    // ==========================================
    static class LoginDialog extends JDialog {
        private AdminUser authenticatedUser = null;
        private final Map<String, AdminUser> users = new HashMap<>();

        public LoginDialog(Frame parent) {
            super(parent, "FitymaBank - Biztonsági Belépés", true);
            setSize(400, 360);
            setResizable(false);
            setLocationRelativeTo(null);
            setDefaultCloseOperation(DISPOSE_ON_CLOSE);

            // Teszt felhasználók regisztrálása
            users.put("admin", new AdminUser("admin", "admin123", "Kovács Gábor", "ADMIN"));
            users.put("ugyintezo", new AdminUser("ugyintezo", "bank123", "Kiss Anna", "OPERATOR"));

            JPanel mainPanel = new JPanel(new BorderLayout());
            mainPanel.setBackground(Color.WHITE);

            // Sötét fejléc
            JPanel header = new JPanel(new GridLayout(2, 1));
            header.setBackground(SIDEBAR_BG);
            header.setBorder(new EmptyBorder(20, 25, 20, 25));

            JLabel title = new JLabel("FitymaBANK ADMIN");
            title.setForeground(Color.WHITE);
            title.setFont(new Font("SansSerif", Font.BOLD, 18));

            JLabel subtitle = new JLabel("Kérjük, adja meg belépési adatait");
            subtitle.setForeground(new Color(148, 163, 184));
            subtitle.setFont(new Font("SansSerif", Font.PLAIN, 12));

            header.add(title);
            header.add(subtitle);
            mainPanel.add(header, BorderLayout.NORTH);

            // Űrlap mezők
            JPanel formPanel = new JPanel();
            formPanel.setLayout(new BoxLayout(formPanel, BoxLayout.Y_AXIS));
            formPanel.setBackground(Color.WHITE);
            formPanel.setBorder(new EmptyBorder(20, 30, 15, 30));

            JLabel userLbl = new JLabel("Felhasználónév:");
            userLbl.setFont(new Font("SansSerif", Font.BOLD, 13));
            JTextField userField = new JTextField("admin");
            userField.setMaximumSize(new Dimension(Integer.MAX_VALUE, 35));

            JLabel passLbl = new JLabel("Jelszó:");
            passLbl.setFont(new Font("SansSerif", Font.BOLD, 13));
            JPasswordField passField = new JPasswordField("admin123");
            passField.setMaximumSize(new Dimension(Integer.MAX_VALUE, 35));

            JLabel errorLabel = new JLabel(" ");
            errorLabel.setForeground(new Color(220, 38, 38));
            errorLabel.setFont(new Font("SansSerif", Font.PLAIN, 12));

            formPanel.add(userLbl);
            formPanel.add(Box.createRigidArea(new Dimension(0, 5)));
            formPanel.add(userField);
            formPanel.add(Box.createRigidArea(new Dimension(0, 12)));
            formPanel.add(passLbl);
            formPanel.add(Box.createRigidArea(new Dimension(0, 5)));
            formPanel.add(passField);
            formPanel.add(Box.createRigidArea(new Dimension(0, 8)));
            formPanel.add(errorLabel);

            mainPanel.add(formPanel, BorderLayout.CENTER);

            // Gombok
            JPanel btnPanel = new JPanel(new FlowLayout(FlowLayout.RIGHT, 15, 12));
            btnPanel.setBackground(BG_LIGHT);

            JButton cancelBtn = new JButton("Kilépés");
            cancelBtn.addActionListener(e -> dispose());

            JButton loginBtn = new JButton("Bejelentkezés");
            loginBtn.setBackground(ACCENT_BLUE);
            loginBtn.setForeground(Color.WHITE);
            loginBtn.setFont(new Font("SansSerif", Font.BOLD, 13));

            btnPanel.add(cancelBtn);
            btnPanel.add(loginBtn);
            mainPanel.add(btnPanel, BorderLayout.SOUTH);

            // Enter billentyűvel is működjön a belépés
            getRootPane().setDefaultButton(loginBtn);

            loginBtn.addActionListener(e -> {
                String username = userField.getText().trim();
                String password = new String(passField.getPassword());

                AdminUser user = users.get(username);
                if (user != null && user.password.equals(password)) {
                    authenticatedUser = user;
                    dispose();
                } else {
                    errorLabel.setText("Hibás felhasználónév vagy jelszó!");
                    passField.setText("");
                }
            });

            add(mainPanel);
        }

        public AdminUser getAuthenticatedUser() {
            return authenticatedUser;
        }
    }

    public static void startApplication() {
        LoginDialog loginDialog = new LoginDialog(null);
        loginDialog.setVisible(true); // Megállítja a futást, amíg a dialógus be nem zárul

        AdminUser user = loginDialog.getAuthenticatedUser();
        if (user != null) {
            new Demo(user).setVisible(true);
        } else {
            System.exit(0);
        }
    }

    public static void main(String[] args) {
        try {
            for (UIManager.LookAndFeelInfo info : UIManager.getInstalledLookAndFeels()) {
                if ("Nimbus".equals(info.getName())) {
                    UIManager.setLookAndFeel(info.getClassName());
                    break;
                }
            }
        } catch (Exception ignored) {}

        SwingUtilities.invokeLater(Demo::startApplication);
    }
}