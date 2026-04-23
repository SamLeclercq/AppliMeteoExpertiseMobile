import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { ImageBackground, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function MeteoScreen() {
  const router = useRouter();
  const [favoris, setFavoris] = useState([]);
  const [ville, definirVille] = useState("");
  const [suggestions, definirSuggestions] = useState([]);
  const [villeSelectionnee, definirVilleSelectionnee] = useState(null);
  const [temperature, definirTemperature] = useState(null);
  const [meteo, definirMeteo] = useState(null); 
  const [previsions, definirPrevisions] = useState([]);

  useFocusEffect(
    useCallback(() => {
      const chargerFavoris = async () => {
        const saved = await AsyncStorage.getItem("favorisCache");
        if (saved) setFavoris(JSON.parse(saved));
      };
      chargerFavoris();
    }, [])
  );

  const estFavori = (villeId) => favoris.some(v => v.id === villeId);

  const toggleFavori = async (v) => {
    let nouvelleListe;
    if (estFavori(v.id)) {
      nouvelleListe = favoris.filter(f => f.id !== v.id);
    } else {
      nouvelleListe = [...favoris, v];
    }
    setFavoris(nouvelleListe);
    await AsyncStorage.setItem("favorisCache", JSON.stringify(nouvelleListe));
  };

  const chercherSuggestions = async () => {
    if (!ville) return;
    try {
      const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(ville)}&count=10&language=fr`);
      const data = await response.json();
      definirSuggestions(data.results || []);
    } catch (error) { console.error(error); }
  };

  const obtenirTemperature = async (v) => {
    try {
      const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${v.latitude}&longitude=${v.longitude}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&temperature_unit=celsius&timezone=${v.timezone}`);
      const data = await response.json();
      
      if (data.current_weather) {
        definirTemperature(data.current_weather.temperature);
        definirMeteo(data.current_weather.weathercode); 
      }
      
      if (data.daily) {
        definirPrevisions(data.daily.time.map((d, i) => ({
          date: d, max: data.daily.temperature_2m_max[i], min: data.daily.temperature_2m_min[i], code: data.daily.weathercode[i]
        })));
      }
    } catch (error) { console.error(error); }
  };

  const selectionnerVille = (item) => {
    definirVille(item.name); 
    definirVilleSelectionnee(item); 
    definirSuggestions([]); 
    obtenirTemperature(item);
  };

  const obtenirHeureVille = () => {
    if (!villeSelectionnee) return "";
    return new Date().toLocaleTimeString("fr-FR", { timeZone: villeSelectionnee.timezone, hour: "2-digit", minute: "2-digit" });
  };

  const imageMeteo = () => {
    if(meteo == null) return require("../assets/images/pluie.jpg");
    if (meteo === 0) return require("../assets/images/pluie.jpg");
    if ([1, 2, 3].includes(meteo)) return require("../assets/images/nuageux.jpg");
    if ([45, 48].includes(meteo)) return require("../assets/images/brouillard.jpg");
    if ([51, 53, 55].includes(meteo)) return require("../assets/images/bruine.jpg");
    if ([56, 57].includes(meteo)) return require("../assets/images/bruineGlace.jpg");
    if ([61, 63, 65].includes(meteo)) return require("../assets/images/pluie.jpg");
    if ([66, 67].includes(meteo)) return require("../assets/images/pluieGlace.jpg");
    if ([71, 73, 75].includes(meteo)) return require("../assets/images/neige.jpg");
    if (meteo === 77) return require("../assets/images/neigeGlace.jpg");
    if ([80, 81, 82].includes(meteo)) return require("../assets/images/pluieViolent.jpg");
    if ([85, 86].includes(meteo)) return require("../assets/images/neigeAverse.jpg");
    if (meteo === 95) return require("../assets/images/orage.jpg");
    if ([96, 99].includes(meteo)) return require("../assets/images/orageViolent.jpg");
    return require("../assets/images/soleil.jpg");
  };

  const getMeteoTableau = (code) => {
    if (code == null) return "No Info​​"; 
    if (code === 0) return "☀️"; 
    if ([1, 2, 3].includes(code)) return "☁️​";
    if ([45, 48].includes(code)) return "🌫️​";
    if ([51, 53, 55].includes(code)) return "🌧️​";
    if ([56, 57].includes(code)) return "🧊";
    if ([61, 63, 65].includes(code)) return "🌧️";
    if ([66, 67].includes(code)) return "🌨️";
    if ([71, 73, 75].includes(code)) return "❄️";
    if (code === 77) return "❄️";
    if ([80, 81, 82].includes(code)) return "🌦️";
    if ([85, 86].includes(code)) return "🌨️";
    if (code === 95) return "⛈️";
    if ([96, 99].includes(code)) return "⛈️"; 
    return "No Info​"; 
  };

  return (
    <ImageBackground source={imageMeteo()} style={styles.backgroundImage}>
      <ScrollView style={styles.overlay}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={{color: 'white', fontWeight: 'bold'}}>← Favoris</Text>
          </TouchableOpacity>
          <Text style={styles.nomVilleHeader}>{villeSelectionnee ? villeSelectionnee.name : "Météo"}</Text>
          {villeSelectionnee && (
             <TouchableOpacity onPress={() => toggleFavori({...villeSelectionnee, temperature, meteo})}>
               <Text style={{fontSize: 24}}>{estFavori(villeSelectionnee.id) ? "⭐" : "☆"}</Text>
             </TouchableOpacity>
          )}
        </View>

        <TextInput placeholder="Rechercher une ville" placeholderTextColor="white" style={styles.input} value={ville} onChangeText={definirVille} onSubmitEditing={chercherSuggestions} />

        {suggestions.map((item) => (
          <TouchableOpacity key={item.id} style={styles.item} onPress={() => selectionnerVille(item)}>
            <Text style={styles.itemText}>{item.name}, {item.country}</Text>
          </TouchableOpacity>
        ))}

        {villeSelectionnee && temperature !== null && (
          <View style={styles.zoneMeteo}>
            <Text style={styles.temperatureGrande}>{Math.round(temperature)}°C</Text>
            <Text style={styles.heureAffichee}>{obtenirHeureVille()}</Text>
            <View style={styles.tableauContainer}>
              <Text style={styles.tableauTitre}>Jour                                Météo           Temperatures</Text>
              
              {previsions.map((jour, index) => (
                <View key={index} style={styles.ligneTableau}>
                  <Text style={styles.colDate}>{new Date(jour.date).toLocaleDateString("fr-FR", {weekday: 'short', day: 'numeric'})}</Text>
                  <Text style={styles.colEmoji}>{getMeteoTableau(jour.code)}</Text>
                  <Text style={styles.colTemp}>{Math.round((jour.max + jour.min)/2)}°C</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: { flex: 1 },
  overlay: { flex: 1, paddingTop: 60, backgroundColor: "rgba(0, 0, 0, 0.3)" },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 20 },
  nomVilleHeader: { fontSize: 30, fontWeight: "bold", color: "white" },
  input: { marginHorizontal: 30, borderWidth: 1, borderColor: "white", borderRadius: 25, padding: 12, color: "white", backgroundColor: "rgba(255, 255, 255, 0.2)" },
  item: { marginHorizontal: 30, padding: 15, backgroundColor: "white", marginTop: 5, borderRadius: 10 },
  itemText: { color: "black" },
  zoneMeteo: { alignItems: "center", marginTop: 20 },
  temperatureGrande: { fontSize: 80, fontWeight: "bold", color: "white" },
  heureAffichee: { color: "white", fontSize: 18, marginBottom: 10 },
  tableauContainer: { width: "90%", backgroundColor: "rgba(0, 0, 0, 0.4)", borderRadius: 20, padding: 15, marginTop: 20, marginBottom: 50 },
  tableauTitre: { color: "white", fontWeight: "bold", marginBottom: 10, opacity: 0.8 },
  ligneTableau: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 10, borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.2)' },
  colDate: { color: "white", width: 100 },
  colEmoji: { fontSize: 18 },
  colTemp: { color: "white", fontWeight: "bold", width: 60, textAlign: 'right' }
});