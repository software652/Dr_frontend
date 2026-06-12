'use client';
import React from 'react';
import { YourReports } from '@components/Dashboard/YourReports';
import Typography from '@library/Typography';
import { View } from '@library/View';

export default function YourReportsPage() {
    return (
        <View className="chat-history-container" style={{ paddingTop: '1.5rem', paddingBottom: '0rem' }}>
            <YourReports />
        </View>
    );
}
