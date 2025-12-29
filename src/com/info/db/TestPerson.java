package com.info.db;

import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;

public class TestPerson {

    public static void main(String[] args) {

        try {
            Connection cn = ConnexionDB.getConnexion();
            Statement st = cn.createStatement();
            ResultSet rs = st.executeQuery("SELECT * FROM person");

            while (rs.next()) {
                System.out.println(
                    rs.getInt("id") + " | " +
                    rs.getString("Name") + " | " +
                    rs.getInt("Age")
                );
            }

        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
