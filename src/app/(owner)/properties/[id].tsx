import { useLocalSearchParams } from 'expo-router';
import { OwnerPropertyEditor } from '../../../components/owner-property-editor';
export default function EditProperty() { const { id } = useLocalSearchParams<{ id: string }>(); return <OwnerPropertyEditor propertyId={id} />; }
