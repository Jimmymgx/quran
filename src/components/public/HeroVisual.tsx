import { OrnamentDivider } from '@/design-system';
import { Photo } from './Photo';

/**
 * Signature hero: a mihrab-arched photograph (public/images/home/hero.webp) carrying the hadith as its caption.
 * No competing UI overlays; the product previews live further down the page.
 */
export function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-md pb-0 sm:max-w-sm sm:pb-0 lg:max-w-[30rem]">
      <div className="relative">
        <Photo
          src="home/hero" alt="طالب يتلو القرآن الكريم من مصحف موضوع على حامل خشبي في قاعة دراسية دافئة الإضاءة"
          ratio="aspect-[5/4] sm:aspect-[4/5]" className="rounded-t-[50%] rounded-b-xl shadow-lift sm:rounded-t-full" position="object-[75%_14%] sm:object-center"
          priority tone="dark" entrance="hero" delay={350} width={1600} height={2000} sizes="(min-width:1024px) 28rem, 90vw"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-primary-900/85 via-primary-900/20 to-transparent" aria-hidden />
          <figure className="absolute inset-x-0 bottom-0 px-6 pb-5 text-center sm:px-8 sm:pb-9">
            <blockquote className="quran-text text-[1.2rem] leading-[1.9] text-gold-300 sm:text-[1.65rem] sm:leading-[2]">خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ</blockquote>
            <figcaption className="text-caption text-white/70">رواه البخاري</figcaption>
            <OrnamentDivider className="mx-auto mt-3 hidden sm:flex max-w-[10rem] !text-gold-500" />
          </figure>
        </Photo>
      </div>

    </div>
  );
}
