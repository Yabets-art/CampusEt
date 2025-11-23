import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { MapPin, Navigation, Users, ArrowLeft } from 'lucide-react-native';
import { getCampuses, supabase } from '@/services/apiService';
import { Campus } from '@/types/university';

interface Region {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

export default function MapScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCampus, setSelectedCampus] = useState<Campus | null>(null);
  const [region, setRegion] = useState<Region>({
    latitude: 9.1450, // Addis Ababa coordinates as default
    longitude: 38.7525,
    latitudeDelta: 0.1,
    longitudeDelta: 0.1,
  });

  useEffect(() => {
    initializeMap();
  }, []);

  const initializeMap = async () => {
    try {
      // Request location permissions
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Location Permission',
          'Location permission is required to show your position on the map.',
          [{ text: 'OK' }]
        );
      } else {
        // Get current location
        const currentLocation = await Location.getCurrentPositionAsync({});
        setLocation(currentLocation);

        // Update region to user's location
        setRegion({
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        });
      }

      // Load campuses
      const campusesData = await getCampuses();
      setCampuses(campusesData);
    } catch (error) {
      console.error('Error initializing map:', error);
      Alert.alert('Error', 'Failed to load map data');
    } finally {
      setLoading(false);
    }
  };

  const navigateToCampus = (campus: Campus) => {
    if (!location) {
      Alert.alert('Location Required', 'Please enable location services to get directions.');
      return;
    }

    const url = `https://www.google.com/maps/dir/?api=1&origin=${location.coords.latitude},${location.coords.longitude}&destination=${campus.latitude},${campus.longitude}&travelmode=driving`;

    Alert.alert(
      'Open in Maps',
      `Get directions to ${campus.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Open Maps',
          onPress: () => {
            // In a real app, you'd use Linking.openURL(url)
            Alert.alert('Directions', `Directions to ${campus.name} would open in Google Maps`);
          }
        }
      ]
    );
  };

  const centerOnUser = () => {
    if (location) {
      setRegion({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    }
  };

  const showCampusDetails = (campus: Campus) => {
    setSelectedCampus(campus);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2563eb" />
          <Text style={styles.loadingText}>Loading map...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Campus Map</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Map */}
      <View style={styles.mapContainer}>
        <MapView
          style={styles.map}
          region={region}
          onRegionChangeComplete={setRegion}
          showsUserLocation={true}
          showsMyLocationButton={false}
          zoomEnabled={true}
          scrollEnabled={true}
        >
          {/* Campus Markers */}
          {campuses.map((campus) => (
            <Marker
              key={campus.id}
              coordinate={{
                latitude: campus.latitude,
                longitude: campus.longitude,
              }}
              title={campus.name}
              description={`${campus.location} • ${campus.student_count} students`}
              onPress={() => showCampusDetails(campus)}
            >
              <View style={styles.campusMarker}>
                <MapPin size={24} color="#2563eb" />
              </View>
            </Marker>
          ))}
        </MapView>

        {/* Map Controls */}
        <View style={styles.mapControls}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={centerOnUser}
          >
            <Navigation size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Campus Details Modal */}
      {selectedCampus && (
        <View style={styles.detailsModal}>
          <View style={styles.detailsContent}>
            <Text style={styles.campusName}>{selectedCampus.name}</Text>
            <Text style={styles.campusLocation}>{selectedCampus.location}</Text>
            <Text style={styles.campusStats}>
              {selectedCampus.student_count} students • {selectedCampus.faculties} faculties
            </Text>

            <View style={styles.detailsActions}>
              <TouchableOpacity
                style={styles.detailsButton}
                onPress={() => navigateToCampus(selectedCampus)}
              >
                <Navigation size={16} color="#ffffff" />
                <Text style={styles.detailsButtonText}>Get Directions</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.detailsButton}
                onPress={() => {
                  router.push({
                    pathname: '/students',
                    params: { campusId: selectedCampus.id.toString() }
                  });
                  setSelectedCampus(null);
                }}
              >
                <Users size={16} color="#ffffff" />
                <Text style={styles.detailsButtonText}>View Students</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setSelectedCampus(null)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  campusMarker: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 8,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  mapControls: {
    position: 'absolute',
    right: 16,
    bottom: 100,
  },
  controlButton: {
    backgroundColor: '#2563eb',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  detailsModal: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  detailsContent: {
    alignItems: 'center',
  },
  campusName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  campusLocation: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 4,
  },
  campusStats: {
    fontSize: 14,
    color: '#9ca3af',
    marginBottom: 20,
  },
  detailsActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  detailsButton: {
    backgroundColor: '#2563eb',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailsButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  closeButton: {
    padding: 12,
  },
  closeButtonText: {
    color: '#6b7280',
    fontSize: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6b7280',
  },
});
