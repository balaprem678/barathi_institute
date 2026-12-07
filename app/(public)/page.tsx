import React from 'react';
import Home from '@/components/Home';
import Blogs from './blog/page';
import { getStaticPageMetadata, getStaticPageSchema } from '@/lib/seo';
import { Metadata } from 'next';
import Snowfall from '../Celebrations/Christmas/Snowfall';
import ChristmasTree from '../Celebrations/Christmas/christmastree';
import Discolight from '../Celebrations/Christmas/Discolight';

export async function generateMetadata(): Promise<Metadata> {
    return await getStaticPageMetadata('/');
}


export default async function App() {
    const schemaScript = await getStaticPageSchema('/');

    return (
        <>
        <Snowfall/>
        <ChristmasTree/>
        <Discolight/>
            <Home schemaScript={schemaScript} />
            {/* <Blogs /> */}
        </>
    );
}
